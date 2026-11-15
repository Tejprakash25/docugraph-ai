# Sample audit file (fictional)

Everything in this folder is invented for demos and tests. The client, the
vendors, the GSTINs, the bank and every amount are made up. Do not present
this file as real client data, and do not use it as a template for real
invoices or agreements.

## What is in the file

| File | Document | Becomes |
|---|---|---|
| `invoice_inv_0418.md` | Purchase invoice from Sharma Traders | PDF |
| `invoice_inv_0431.md` | Second purchase invoice from Sharma Traders | PDF |
| `supply_agreement_sharma.md` | Supply agreement with Sharma Traders | PDF |
| `bank_statement_aug_2026.csv` | Current-account statement extract | PDF via the preparation tool |
| `tally_daybook_aug_2026.xml` | Tally Day Book export (purchases and payments) | PDF via the preparation tool |

## Problems planted in the file

An auditor checking this client should find these four issues. The demo
questions in `questions.md` are written to surface each one with a cited page.

1. **Short payment.** INV-0418 is for ₹2,36,000, but only ₹2,10,000 was paid.
2. **Rate above contract.** The agreement fixes ₹1,800 per crate; INV-0418 bills ₹2,000.
3. **Payment without an invoice.** ₹42,480 was paid to Om Logistics; no invoice is in the file.
4. **GSTIN mismatch.** The invoice GSTIN for Sharma Traders differs from the one in the agreement.

## Run the demo

```bash
docker compose up -d
backend/.venv/bin/python scripts/demo_audit.py   # or any Python with httpx and PyMuPDF
```

The script converts the files to PDF, ingests them through the normal
`POST /ingest` endpoint, asks the questions in `questions.md` and prints each
answer with its citations.

To run the same demo on a real, anonymised client file, put its PDFs, Tally
XML, Excel or CSV exports in one folder and pass `--folder path/to/folder`.
Remove names, PAN, GSTIN and account numbers before you do.
