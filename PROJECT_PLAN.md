# DocuGraph AI — Project Plan

## Positioning (from 15 November 2026)

We sell one finished job, not a technology: **audit evidence, found and cited
in minutes, for CA firms in Pune.** A firm uploads a client's invoices, bank
statements, agreements and Tally exports, asks what it needs to check, and gets
answers that cite the page.

The engine stays exactly the same; only the story changes. Product and
business detail: [docs/DocuGraph_AI_PRD_v1.4.md](./docs/DocuGraph_AI_PRD_v1.4.md)
and [docs/CA_PILOT_PLAYBOOK.md](./docs/CA_PILOT_PLAYBOOK.md).

## Phase 1 ✅ DONE: Foundation

- FastAPI skeleton, environment configuration, Docker Compose (FastAPI, Neo4j, Qdrant), `/health`

## Phase 2 ✅ DONE: Ingestion

- PyMuPDF parsing, page-aware 300–500 token chunks with 50-token overlap
- LLM entity and relationship extraction with confidence scores
- Groq → Gemini → local fallback, upload validation, `POST /ingest`

## Phase 3 ✅ DONE: Indexing

- Neo4j triplets with provenance, Qdrant embeddings, document and chunk metadata
- `/documents/{id}/stats`, dependency-aware `/health`

## Phase 4 ✅ DONE: Query Processing

- Bounded vector search, parameterized graph search (up to 3 hops)
- RRP-inspired path rethinking before provenance-chunk ranking
- Fixed 15 Nov 2026: `document_id` now limits graph and fused results to that document

## Phase 5 ✅ DONE: Synthesis

- Groq → Gemini → deterministic synthesis, `[chunk_id]` allowlisting, page lookup,
  confidence and citation coverage, response redaction

## Phase 6 ✅ DONE: Frontend (15 Nov 2026)

The Phase 6 scope is complete. The graph view and metrics page below are
intentionally deferred and are not Phase 6 completion blockers.

- React + Vite + TypeScript + Tailwind, white theme from the logo colours (60/30/10)
- Pages: Home, How it works, Pricing, About, Book a pilot, Workspace, Terms,
  Privacy, Cookies, 404; `robots.txt`, `sitemap.xml`, favicon, Vercel rewrites
- Workspace: add PDFs, ask questions, numbered citations with document, page and excerpt,
  "not found" state, service status
- Deferred: vis.js graph view and metrics page; reconsider after the pilots because CA firms
  judge the product by its cited answers.

## Phase 6b ✅ DONE: Audit file support (15 Nov 2026)

- `backend/tools/prepare_audit_file.py`: Tally XML, Excel and CSV → page-numbered PDFs
- `data/sample_audit/`: fictional client file with four planted issues
- `scripts/demo_audit.py`: end-to-end demo through the public API

## Phase 7: Integration and Ship

- End-to-end tests on live Neo4j and Qdrant
- 50-question benchmark, including the sample audit questions, against vector-only and graph-only baselines
- Host the API on a server in India; deploy the website to Vercel
- Authentication for the workspace before any real client file is loaded

## 90-day business plan

| Weeks | Goal | Done when |
|---|---|---|
| 1–4 | Demo on an anonymised audit file and prepare for pilot conversations | Demo runs on a real anonymised file with an LLM key configured |
| 5–8 | Meet 20 CA firms in Pune | 3 paid pilots signed |
| 9–12 | Measure hours saved, convert pilots | 1 conversion to the Firm plan, 2 written testimonials |

**Decision rule at day 90:** 3 paid pilots and 1 conversion → register the
company and go full speed (GST notices next, then the CAs' SME clients). Below
that → keep it as the final-year project, research paper and an engine for client
projects.

**Stop doing now:** more website polish, more features, more AI tooling. The next
bottleneck is conversations, not code.

## Current Status

Phases 1–6 are complete; the graph view and metrics page remain intentionally
deferred. Next: demo on a real anonymised audit file, then Phase 7 hosting and
workspace authentication before the first pilot.
