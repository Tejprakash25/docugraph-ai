// src/components/EvidenceSheet.tsx
// The hero's one bold element: the job itself. Figures match the fictional
// sample file in data/sample_audit, so the demo reproduces what the page shows.
import React from 'react';

export const EvidenceSheet: React.FC = () => (
  <figure className="sheet" aria-labelledby="sheet-caption">
    <div className="sheet-q">
      <span className="sheet-label">Audit manager asks</span>
      <p>Was Sharma Traders invoice INV-0418 paid in full?</p>
    </div>

    <div className="sheet-a">
      <span className="sheet-label">Answer</span>
      <p>
        No. INV-0418 is for ₹2,36,000<span className="cite" aria-label="source 1">1</span>, but the bank statement shows{' '}
        ₹2,10,000 paid on 20 Aug 2026<span className="cite" aria-label="source 2">2</span>. That leaves{' '}
        <span className="amount-flag">₹26,000 unpaid</span> with no credit note in the file.
      </p>
      <p>
        The invoice also bills ₹2,000 per crate. The supply agreement fixes ₹1,800
        <span className="cite" aria-label="source 3">3</span>.
      </p>
    </div>

    <div className="sheet-sources">
      <div className="source-row">
        <span className="cite" aria-hidden="true">1</span>
        <strong>Invoice INV-0418</strong>
        <span>page 1</span>
      </div>
      <div className="source-row">
        <span className="cite" aria-hidden="true">2</span>
        <strong>Bank statement, Aug 2026</strong>
        <span>page 1, row 5</span>
      </div>
      <div className="source-row">
        <span className="cite" aria-hidden="true">3</span>
        <strong>Supply agreement, clause 4.1</strong>
        <span>page 1</span>
      </div>
    </div>

    <figcaption id="sheet-caption" className="sheet-foot">
      Example answer from our sample client file. All names and figures are fictional.
    </figcaption>
  </figure>
);

export default EvidenceSheet;
