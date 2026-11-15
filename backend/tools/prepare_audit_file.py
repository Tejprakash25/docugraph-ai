"""Turn Tally XML, Excel (.xlsx) and CSV exports into page-numbered PDFs.

The ingestion engine accepts PDFs only. This tool sits in front of it and does
not change it: each spreadsheet row becomes one self-describing line
("Row 12. Date: 20-08-2026; Party: Sharma Traders; Amount: 2,10,000.00") so a
cited page also tells the auditor which row the evidence came from.

Usage (from the backend folder):

    python -m tools.prepare_audit_file ledger.xml register.xlsx --out ../prepared

Only the standard library and PyMuPDF are used. Nothing is sent anywhere.
"""

from __future__ import annotations

import argparse
import csv
import io
import re
import sys
import textwrap
import xml.etree.ElementTree as ElementTree
import zipfile
from dataclasses import dataclass
from pathlib import Path

import fitz

SUPPORTED_SUFFIXES = {".csv", ".xlsx", ".xml"}
MAX_INPUT_BYTES = 50 * 1024 * 1024
MAX_ROWS = 20_000
PAGE_WIDTH, PAGE_HEIGHT = 595, 842
MARGIN = 50
FONT_SIZE = 8.5
LINE_HEIGHT = 12
WRAP_WIDTH = 118
_SHEET_NAMESPACE = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
_RELATIONSHIP_NAMESPACE = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
_CELL_REFERENCE = re.compile(r"([A-Z]+)(\d+)")


class PreparationError(ValueError):
    """Raised when an export cannot be converted safely."""


@dataclass
class Table:
    name: str
    headers: list[str]
    rows: list[list[str]]


def _clean(value: object) -> str:
    return re.sub(r"\s+", " ", str(value if value is not None else "")).strip()


def _headers_and_rows(raw_rows: list[list[str]], name: str) -> Table:
    rows = [[_clean(cell) for cell in row] for row in raw_rows]
    rows = [row for row in rows if any(row)]
    if not rows:
        return Table(name, [], [])
    width = max(len(row) for row in rows)
    header = rows[0] + [""] * (width - len(rows[0]))
    headers = [cell or f"Column {index + 1}" for index, cell in enumerate(header)]
    body = [row + [""] * (width - len(row)) for row in rows[1:]]
    if len(body) > MAX_ROWS:
        raise PreparationError(f"{name} has more than {MAX_ROWS:,} rows; split the export first")
    return Table(name, headers, body)


def read_csv(content: bytes, name: str) -> list[Table]:
    text = content.decode("utf-8-sig", errors="replace")
    try:
        dialect = csv.Sniffer().sniff(text[:4096], delimiters=",;\t|")
    except csv.Error:
        dialect = csv.excel
    return [_headers_and_rows(list(csv.reader(io.StringIO(text), dialect)), name)]


def _column_index(letters: str) -> int:
    index = 0
    for letter in letters:
        index = index * 26 + (ord(letter) - 64)
    return index - 1


def read_xlsx(content: bytes, name: str) -> list[Table]:
    try:
        archive = zipfile.ZipFile(io.BytesIO(content))
    except zipfile.BadZipFile as exc:
        raise PreparationError(f"{name} is not a valid .xlsx file") from exc
    with archive:
        if sum(info.file_size for info in archive.infolist()) > MAX_INPUT_BYTES * 4:
            raise PreparationError(f"{name} expands beyond the safe size limit")
        files = set(archive.namelist())
        shared: list[str] = []
        if "xl/sharedStrings.xml" in files:
            root = ElementTree.fromstring(archive.read("xl/sharedStrings.xml"))
            for item in root.findall("s:si", _SHEET_NAMESPACE):
                shared.append("".join(node.text or "" for node in item.iter(f"{{{_SHEET_NAMESPACE['s']}}}t")))

        sheets: list[tuple[str, str]] = []
        if "xl/workbook.xml" in files and "xl/_rels/workbook.xml.rels" in files:
            workbook = ElementTree.fromstring(archive.read("xl/workbook.xml"))
            relations = ElementTree.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
            targets = {rel.get("Id"): rel.get("Target", "") for rel in relations}
            for sheet in workbook.findall("s:sheets/s:sheet", _SHEET_NAMESPACE):
                target = targets.get(sheet.get(_RELATIONSHIP_NAMESPACE), "").lstrip("/")
                path = target if target.startswith("xl/") else f"xl/{target}"
                if path in files:
                    sheets.append((sheet.get("name") or path, path))
        if not sheets:
            sheets = [(path.rsplit("/", 1)[-1], path) for path in sorted(files) if path.startswith("xl/worksheets/sheet")]

        tables: list[Table] = []
        for sheet_name, path in sheets:
            root = ElementTree.fromstring(archive.read(path))
            raw_rows: list[list[str]] = []
            for row in root.iter(f"{{{_SHEET_NAMESPACE['s']}}}row"):
                values: dict[int, str] = {}
                for cell in row.findall("s:c", _SHEET_NAMESPACE):
                    match = _CELL_REFERENCE.match(cell.get("r", ""))
                    column = _column_index(match.group(1)) if match else len(values)
                    kind = cell.get("t")
                    if kind == "inlineStr":
                        value = "".join(node.text or "" for node in cell.iter(f"{{{_SHEET_NAMESPACE['s']}}}t"))
                    else:
                        node = cell.find("s:v", _SHEET_NAMESPACE)
                        value = node.text if node is not None and node.text else ""
                        if kind == "s" and value.isdigit() and int(value) < len(shared):
                            value = shared[int(value)]
                    values[column] = value
                if values:
                    raw_rows.append([values.get(index, "") for index in range(max(values) + 1)])
            tables.append(_headers_and_rows(raw_rows, f"{name} / {sheet_name}"))
        return tables


def _tally_date(value: str) -> str:
    return f"{value[6:8]}-{value[4:6]}-{value[0:4]}" if re.fullmatch(r"\d{8}", value) else value


def _tally_amount(value: str) -> str:
    try:
        amount = abs(float(value.replace(",", "")))
    except ValueError:
        return value
    whole, paise = f"{amount:.2f}".split(".")
    # Indian digit grouping: 2,10,000.00
    head, tail = whole[:-3], whole[-3:]
    head = ",".join(re.findall(r"\d{1,2}", head[::-1]))[::-1] if head else ""
    return f"{head},{tail}.{paise}" if head else f"{tail}.{paise}"


def read_tally_xml(content: bytes, name: str) -> list[Table]:
    try:
        root = ElementTree.fromstring(content)
    except ElementTree.ParseError as exc:
        raise PreparationError(f"{name} is not valid Tally XML") from exc
    headers = ["Date", "Voucher type", "Voucher no", "Party", "Ledger", "Debit/Credit", "Amount", "Narration"]
    rows: list[list[str]] = []
    for voucher in root.iter("VOUCHER"):
        def text(tag: str) -> str:
            return _clean(voucher.findtext(tag) or "")

        base = [
            _tally_date(text("DATE")),
            text("VOUCHERTYPENAME") or voucher.get("VCHTYPE", ""),
            text("VOUCHERNUMBER"),
            text("PARTYLEDGERNAME"),
        ]
        entries = [
            entry
            for tag in ("ALLLEDGERENTRIES.LIST", "LEDGERENTRIES.LIST")
            for entry in voucher.findall(tag)
        ]
        if not entries:
            rows.append(base + ["", "", "", text("NARRATION")])
        for entry in entries:
            amount = _clean(entry.findtext("AMOUNT") or "")
            side = "Debit" if amount.startswith("-") else "Credit" if amount else ""
            rows.append(base + [_clean(entry.findtext("LEDGERNAME") or ""), side, _tally_amount(amount), text("NARRATION")])
        if len(rows) > MAX_ROWS:
            raise PreparationError(f"{name} has more than {MAX_ROWS:,} ledger rows; split the export first")
    if not rows:
        raise PreparationError(f"{name} has no Tally vouchers; export a Day Book or ledger as XML")
    return [Table(name, headers, rows)]


def read_export(path: Path) -> list[Table]:
    suffix = path.suffix.lower()
    if suffix not in SUPPORTED_SUFFIXES:
        raise PreparationError(f"{path.name}: use .csv, .xlsx or Tally .xml")
    if path.stat().st_size > MAX_INPUT_BYTES:
        raise PreparationError(f"{path.name} is larger than {MAX_INPUT_BYTES // (1024 * 1024)} MB")
    content = path.read_bytes()
    if suffix == ".csv":
        return read_csv(content, path.name)
    if suffix == ".xlsx":
        return read_xlsx(content, path.name)
    return read_tally_xml(content, path.name)


def row_line(table: Table, index: int, row: list[str]) -> str:
    pairs = [f"{header}: {value}" for header, value in zip(table.headers, row) if value]
    return f"Row {index}. " + "; ".join(pairs) + "."


def render_pdf(tables: list[Table], title: str) -> bytes:
    document = fitz.open()
    page = None
    y = 0.0

    def new_page() -> None:
        nonlocal page, y
        page = document.new_page(width=PAGE_WIDTH, height=PAGE_HEIGHT)
        page.insert_text((MARGIN, PAGE_HEIGHT - 28), f"{title} - page {document.page_count}", fontname="helv", fontsize=7)
        y = MARGIN

    def write(line: str, *, bold: bool = False, size: float = FONT_SIZE) -> None:
        nonlocal y
        for wrapped in textwrap.wrap(line, WRAP_WIDTH) or [""]:
            if page is None or y > PAGE_HEIGHT - MARGIN - LINE_HEIGHT:
                new_page()
            page.insert_text((MARGIN, y), wrapped, fontname="hebo" if bold else "helv", fontsize=size)
            y += LINE_HEIGHT

    for table in tables:
        write(f"Source: {table.name}", bold=True, size=10)
        write(f"Columns: {', '.join(table.headers)}" if table.headers else "This sheet is empty.")
        y += 4
        # Spreadsheet row numbers: the header is row 1, so data starts at row 2.
        for offset, row in enumerate(table.rows, start=2):
            write(row_line(table, offset, row))
        y += LINE_HEIGHT
    if document.page_count == 0:
        new_page()
    content = document.tobytes()
    document.close()
    return content


def prepare(path: Path, out_dir: Path) -> Path:
    tables = read_export(path)
    if not any(table.rows for table in tables):
        raise PreparationError(f"{path.name} has no data rows")
    out_dir.mkdir(parents=True, exist_ok=True)
    safe_stem = re.sub(r"[^A-Za-z0-9_-]+", "_", path.stem).strip("_") or "export"
    target = out_dir.resolve() / f"{safe_stem}.pdf"
    if target == path.resolve():
        raise PreparationError("Output would overwrite the input file")
    target.write_bytes(render_pdf(tables, path.name))
    return target


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Convert Tally XML, Excel and CSV exports to page-numbered PDFs.")
    parser.add_argument("inputs", nargs="+", type=Path, help=".csv, .xlsx or Tally .xml files")
    parser.add_argument("--out", type=Path, default=Path("prepared"), help="folder for the PDFs (default: prepared)")
    args = parser.parse_args(argv)
    failed = 0
    for path in args.inputs:
        try:
            print(f"prepared {prepare(path, args.out)}")
        except (OSError, PreparationError) as exc:
            failed += 1
            print(f"skipped {path}: {exc}", file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
