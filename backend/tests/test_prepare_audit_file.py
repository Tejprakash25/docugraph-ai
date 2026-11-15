import zipfile

import fitz
import pytest

from services.ingest import parse_pdf
from tools.prepare_audit_file import PreparationError, prepare, read_tally_xml


def pdf_text(path) -> list[str]:
    with fitz.open(path) as document:
        return [page.get_text("text") for page in document]


def test_csv_rows_become_self_describing_lines(tmp_path) -> None:
    source = tmp_path / "purchase register.csv"
    source.write_text("Date,Party,Invoice,Amount\n12-08-2026,Sharma Traders,INV-0418,236000\n,,,\n", encoding="utf-8")
    target = prepare(source, tmp_path / "out")
    assert target.name == "purchase_register.pdf"
    text = "".join(pdf_text(target))
    assert "Row 2. Date: 12-08-2026; Party: Sharma Traders; Invoice: INV-0418; Amount: 236000." in text
    assert "Row 3" not in text


def test_tally_vouchers_keep_dates_amounts_and_ledgers() -> None:
    xml = b"""<ENVELOPE><BODY><DATA><TALLYMESSAGE>
      <VOUCHER VCHTYPE="Payment"><DATE>20260820</DATE><VOUCHERTYPENAME>Payment</VOUCHERTYPENAME>
        <VOUCHERNUMBER>PY-112</VOUCHERNUMBER><PARTYLEDGERNAME>Sharma Traders</PARTYLEDGERNAME>
        <NARRATION>Part payment INV-0418</NARRATION>
        <ALLLEDGERENTRIES.LIST><LEDGERNAME>Sharma Traders</LEDGERNAME><AMOUNT>-210000.00</AMOUNT></ALLLEDGERENTRIES.LIST>
      </VOUCHER></TALLYMESSAGE></DATA></BODY></ENVELOPE>"""
    table = read_tally_xml(xml, "daybook.xml")[0]
    assert table.rows == [["20-08-2026", "Payment", "PY-112", "Sharma Traders", "Sharma Traders", "Debit", "2,10,000.00", "Part payment INV-0418"]]


def test_xlsx_shared_strings_and_sheet_names(tmp_path) -> None:
    source = tmp_path / "register.xlsx"
    ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
    rel = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
    with zipfile.ZipFile(source, "w") as archive:
        archive.writestr("xl/workbook.xml", f'<workbook {ns} {rel}><sheets><sheet name="Purchases" sheetId="1" r:id="rId1"/></sheets></workbook>')
        archive.writestr(
            "xl/_rels/workbook.xml.rels",
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
        )
        archive.writestr("xl/sharedStrings.xml", f"<sst {ns}><si><t>Party</t></si><si><t>Amount</t></si><si><t>Om Logistics</t></si></sst>")
        archive.writestr(
            "xl/worksheets/sheet1.xml",
            f'<worksheet {ns}><sheetData>'
            '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>'
            '<row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>42480</v></c></row>'
            "</sheetData></worksheet>",
        )
    text = "".join(pdf_text(prepare(source, tmp_path)))
    assert "Source: register.xlsx / Purchases" in text
    assert "Row 2. Party: Om Logistics; Amount: 42480." in text


def test_prepared_pdf_is_accepted_by_the_unchanged_ingestion_parser(tmp_path) -> None:
    source = tmp_path / "bank.csv"
    rows = "\n".join(f"{day:02d}-08-2026,NEFT payment {day},{day * 1000}" for day in range(1, 29))
    source.write_text("Date,Description,Amount\n" + rows, encoding="utf-8")
    target = prepare(source, tmp_path / "out")
    parsed = parse_pdf(target.read_bytes(), "bank_aug_2026", target.name)
    assert parsed.chunks and parsed.chunks[0].page_number == 1
    assert "NEFT payment 28" in " ".join(chunk.text for chunk in parsed.chunks)


def test_rejects_unsupported_and_empty_exports(tmp_path) -> None:
    other = tmp_path / "ledger.xls"
    other.write_bytes(b"old excel")
    with pytest.raises(PreparationError, match="use .csv, .xlsx or Tally .xml"):
        prepare(other, tmp_path)
    with pytest.raises(PreparationError, match="no Tally vouchers"):
        read_tally_xml(b"<ENVELOPE/>", "empty.xml")
    empty = tmp_path / "empty.csv"
    empty.write_text("Date,Amount\n", encoding="utf-8")
    with pytest.raises(PreparationError, match="no data rows"):
        prepare(empty, tmp_path / "out")
