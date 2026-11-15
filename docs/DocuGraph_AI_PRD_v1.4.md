# DocuGraph AI - Product Requirements Document

## Version and status

- Version: 1.4
- Updated: 2026-11-15
- Supersedes for positioning, frontend and audit-file support: `DocuGraph_AI_PRD_v1.3.md`
- Unchanged and still authoritative: v1.3 sections on research basis, backend
  capabilities (Phases 1–5) and non-functional requirements
- Product status: Backend Phases 1–5 and frontend Phase 6 complete; Phase 7 pending

## 1. Positioning

DocuGraph AI is sold as one finished job: **audit evidence, found and cited in
minutes, for CA firms.** The first market is CA firms in Pune, reached in person.

The engine is unchanged. What changed is who it is for, how it is described and
the tooling around it.

## 2. Target user and job

- Buyer: partner or senior manager at a CA firm with 2–15 audit staff.
- User: audit assistants and managers doing vouching and verification.
- Job: find the evidence for an audit point across a client's invoices, bank
  statements, agreements and Tally exports, and show where it came from.

## 3. Offer

| Plan | Price | Scope |
|---|---|---|
| Pilot | ₹15,000 for 30 days + ₹5,000 setup | One client audit file, up to 1,000 pages, 1,500 questions, on-site setup |
| Firm | ₹22,000 per month (introductory) | Many client files, up to 5,000 pages and 3,000 questions a month |
| Private | Custom | Runs on the firm's infrastructure; AI model on its hardware on request |

Promise: if the pilot doesn't save the team time, the firm doesn't continue. GST extra.

## 4. Requirements added in v1.4

| ID | Requirement | Status |
|---|---|---|
| PR-14-01 | Website explains the audit job in plain language, with an example answer that cites pages | Complete |
| PR-14-02 | Workspace lets a user add PDFs, ask questions and see numbered citations with document, page and excerpt | Complete |
| PR-14-03 | Workspace shows a clear "not found" state when no cited evidence returns | Complete |
| PR-14-04 | Tally XML, Excel (.xlsx) and CSV exports convert to page-numbered PDFs with one self-describing line per row | Complete |
| PR-14-05 | A fictional sample audit file with planted issues and a one-command demo | Complete |
| PR-14-06 | Questions scoped to one document never return evidence from another document | Complete (bug fix) |
| PR-14-07 | Terms, privacy and cookie pages written for CA firms and the DPDP Act, 2023 | Complete; legal review pending |
| PR-14-08 | `robots.txt`, `sitemap.xml`, canonical URLs and per-page titles and descriptions | Complete |
| PR-14-09 | Workspace authentication before real client files are loaded | Pending, Phase 7 |
| PR-14-10 | OCR for scanned invoices, including Marathi | Pending, after pilots |
| PR-14-11 | Graph visualisation and metrics page | Deferred until after pilots |

## 5. Honesty rules for all copy

- Never claim the product makes audit judgements; it finds and cites evidence.
- State that passages are sent to an AI provider on the Pilot and Firm plans and
  may be processed outside India.
- Label every example built from the sample file as fictional.
- Don't claim scanned-document support until OCR ships.

## 6. Success measures (90 days)

20 firm meetings, 3 paid pilots, 1 conversion to the Firm plan, 2 written
testimonials, and measured hours saved per pilot file.
