# DocuGraph AI

**Audit evidence, found and cited in minutes.** DocuGraph AI helps CA firms check
a client's invoices, bank statements, agreements and Tally exports. Your team
asks a question in plain English; every answer shows the document and page it
came from. If the file doesn't hold the answer, it says so.

Built by Goodlad Twinstars, Pune. Current focus: a 30-day, ₹15,000 pilot with
CA firms in Pune (see [docs/CA_PILOT_PLAYBOOK.md](./docs/CA_PILOT_PLAYBOOK.md)).

## What's in this repository

| Folder | What it is |
|---|---|
| `backend/` | FastAPI engine: PDF ingestion, Neo4j graph, Qdrant vectors, hybrid retrieval with RRP-inspired rethinking, cited answers |
| `backend/tools/prepare_audit_file.py` | Converts Tally XML, Excel (.xlsx) and CSV exports into page-numbered PDFs the engine already accepts |
| `frontend/` | Website and workspace (React, Vite, TypeScript, Tailwind) |
| `data/sample_audit/` | A fictional client audit file with four planted issues, for demos |
| `data/sample_contracts/` | Fictional contracts used by the original tests |
| `scripts/demo_audit.py` | Runs the full audit demo against a running API |
| `docs/` | PRD, SRS, reference summary, pilot playbook |

How the engine works is unchanged. Tally and Excel support is a preparation
step in front of `POST /ingest`, not a change to it.

## Run it locally

```bash
cp .env.example .env          # add GROQ_API_KEY, GEMINI_API_KEY, NEO4J_PASSWORD (8+ characters)
docker compose up --build -d
curl http://localhost:8000/health
```

Website and workspace:

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

The workspace at `/workspace` talks to the API at `VITE_API_URL`
(default `http://localhost:8000`). CORS already allows `localhost:5173`.

## Run the audit demo

```bash
docker compose up -d
python scripts/demo_audit.py                 # needs httpx and PyMuPDF (both in backend/requirements.txt)
```

The script converts the sample file to PDFs, ingests each one through
`POST /ingest`, asks the questions in `data/sample_audit/questions.md` and prints
every answer with its cited document and page. The sample file plants four
problems: a short payment, a rate above contract, a payment with no invoice and
a GSTIN mismatch.

On a real, anonymised client file:

```bash
python scripts/demo_audit.py --folder ~/client_file_anonymised
```

Remove names, PAN, GSTIN and account numbers you don't need before you do.

## Prepare Tally and Excel exports

```bash
cd backend
python -m tools.prepare_audit_file ~/exports/daybook.xml ~/exports/register.xlsx --out ~/exports/pdf
```

- **Tally:** export the Day Book or a ledger as XML. Each voucher line becomes
  `Row N. Date: …; Voucher type: …; Party: …; Ledger: …; Amount: …` with Indian
  digit grouping.
- **Excel / CSV:** every sheet is kept; each row becomes one self-describing line.
- Old `.xls` files: open and save as `.xlsx` first.
- Scanned PDFs without a text layer are not supported yet (OCR is next).

## API

| Endpoint | Purpose |
|---|---|
| `GET /health` | Service status; `degraded` when Neo4j or Qdrant is offline |
| `POST /ingest` | Upload one PDF (`document_id`, `file`, optional `document_type`) |
| `GET /documents/{id}/stats` | Entity and relationship counts with extraction quality |
| `POST /query` | `{"query": "...", "document_id": "optional", "top_k": 8}` returns answer, citations, confidence |

When `document_id` is given, results are limited to that document. Graph search
uses fixed parameterized Cypher; user text is never executed. Without API keys
the engine uses its offline fallback so it stays runnable.

## Tests

```bash
cd backend
.venv/bin/pytest -q            # or: docker compose exec -T fastapi pytest -q
```

Neo4j browser: http://localhost:7474 · Qdrant dashboard: http://localhost:6333/dashboard
