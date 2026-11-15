"""Run the audit demo end to end against a running DocuGraph API.

1. Converts every file in the folder to PDF:
   .md -> PDF (same renderer as the contract fixtures)
   .csv / .xlsx / Tally .xml -> PDF (backend/tools/prepare_audit_file.py)
   .pdf -> used as is
2. Ingests each PDF through POST /ingest.
3. Asks every question in questions.md through POST /query and prints the
   answer with its cited document and pages.

The engine is not modified or imported for retrieval; this script is only an
HTTP client plus the file preparation step.

    python scripts/demo_audit.py                          # bundled fictional file
    python scripts/demo_audit.py --folder ~/anonymised_client --api http://localhost:8000
"""

from __future__ import annotations

import argparse
import re
import sys
import tempfile
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
sys.path.insert(0, str(ROOT / "scripts"))

from generate_sample_pdfs import render  # noqa: E402
from tools.prepare_audit_file import SUPPORTED_SUFFIXES, PreparationError, prepare  # noqa: E402

DEFAULT_FOLDER = ROOT / "data" / "sample_audit"
SKIP_NAMES = {"readme.md", "questions.md"}


def document_id_for(path: Path) -> str:
    return re.sub(r"[^A-Za-z0-9_-]+", "_", path.stem).strip("_")[:128] or "document"


def build_pdfs(folder: Path, out_dir: Path) -> list[Path]:
    pdfs: list[Path] = []
    for path in sorted(folder.iterdir()):
        if not path.is_file() or path.name.lower() in SKIP_NAMES:
            continue
        suffix = path.suffix.lower()
        try:
            if suffix == ".pdf":
                pdfs.append(path)
            elif suffix == ".md":
                target = out_dir / f"{document_id_for(path)}.pdf"
                render(path, target)
                pdfs.append(target)
            elif suffix in SUPPORTED_SUFFIXES:
                pdfs.append(prepare(path, out_dir))
        except PreparationError as exc:
            print(f"  skipped {path.name}: {exc}")
    return pdfs


def read_questions(folder: Path) -> list[str]:
    source = folder / "questions.md"
    if not source.exists():
        return []
    return [line[1:].strip() for line in source.read_text(encoding="utf-8").splitlines() if line.startswith("-") and line[1:].strip()]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--folder", type=Path, default=DEFAULT_FOLDER)
    parser.add_argument("--api", default="http://localhost:8000")
    parser.add_argument("--question", action="append", default=[], help="extra question; repeat as needed")
    args = parser.parse_args()

    folder = args.folder.expanduser().resolve()
    if not folder.is_dir():
        print(f"Folder not found: {folder}")
        return 2

    with httpx.Client(base_url=args.api, timeout=300) as client:
        try:
            health = client.get("/health").json()
        except httpx.HTTPError:
            print(f"Cannot reach the API at {args.api}. Start it with: docker compose up -d")
            return 2
        print(f"API {health.get('status')}: {health.get('services')}")

        with tempfile.TemporaryDirectory() as scratch:
            print(f"\nPreparing files from {folder}")
            pdfs = build_pdfs(folder, Path(scratch))
            if not pdfs:
                print("No supported files found (.pdf, .md, .csv, .xlsx, Tally .xml).")
                return 2
            for pdf in pdfs:
                document_id = document_id_for(pdf)
                with pdf.open("rb") as handle:
                    response = client.post(
                        "/ingest",
                        data={"document_id": document_id, "document_type": "audit_evidence"},
                        files={"file": (pdf.name, handle, "application/pdf")},
                    )
                if response.status_code != 200:
                    print(f"  {document_id}: failed ({response.json().get('error', response.status_code)})")
                    continue
                body = response.json()
                print(f"  {document_id}: {body['pages']} pages, {body['chunks_created']} passages, {body['entities_extracted']} names and amounts")

        questions = read_questions(folder) + args.question
        for number, question in enumerate(questions, start=1):
            response = client.post("/query", json={"query": question, "top_k": 8})
            if response.status_code != 200:
                print(f"\n{number}. {question}\n   failed: {response.json().get('error', response.status_code)}")
                continue
            body = response.json()
            print(f"\n{number}. {question}\n   {body['answer']}")
            if not body["citations"]:
                print("   No cited evidence. Treat this as not found.")
            for citation in body["citations"]:
                pages = ", ".join(str(page) for page in citation["pages"]) or "?"
                print(f"   - {citation['document_id'] or citation['chunk_id']}, page {pages}")
            print(f"   confidence {body['confidence']:.0%} via {body['synthesis_provider']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
