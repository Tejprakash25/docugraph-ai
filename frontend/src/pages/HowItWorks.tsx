// src/pages/HowItWorks.tsx
import React from 'react';
import { ButtonLink } from '../components/Button';
import { ClosingBand } from '../components/ClosingBand';
import { usePageMeta } from '../components/usePageMeta';

export const HowItWorks: React.FC = () => {
  usePageMeta({
    title: 'How it works',
    description:
      'What DocuGraph AI reads, how it answers, how every answer is cited to a page, and what it does not do. Written for CA firms.',
  });

  return (
    <>
      <section className="page-head">
        <div className="shell measure">
          <span className="kicker">How it works</span>
          <h1>From a client's file to a cited answer</h1>
          <p className="lede">
            DocuGraph reads the documents you give it, remembers who and what appears on each page, and answers
            questions only from those pages.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="reads-title">
        <div className="shell split">
          <div>
            <h2 id="reads-title">What it reads</h2>
            <p className="lede" style={{ marginTop: 16 }}>
              The documents an audit file is made of.
            </p>
          </div>
          <ul className="ruled">
            <li>
              <h3>PDF documents</h3>
              <p>Invoices, bank statements, agreements, board minutes, confirmations. Any PDF with selectable text.</p>
            </li>
            <li>
              <h3>Tally exports</h3>
              <p>
                Export the Day Book or a ledger as XML. Each voucher line becomes a numbered row with date, voucher,
                party, ledger and amount, so a citation tells you the row as well as the page.
              </p>
            </li>
            <li>
              <h3>Excel and CSV</h3>
              <p>Purchase registers, bank statement downloads, fixed-asset registers. Every sheet is kept, row by row.</p>
            </li>
            <li>
              <h3>Not yet: scanned paper</h3>
              <p>
                Photos and scanned invoices without a text layer can't be read today. Reading scans, including
                Marathi documents, is the next thing we're building.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section section-band" aria-labelledby="answer-title">
        <div className="shell">
          <div className="section-head">
            <h2 id="answer-title">What happens when you ask</h2>
          </div>
          <ol className="steps" style={{ ['--count' as string]: 4 }}>
            <li>
              <h3>Find by meaning</h3>
              <p>Passages are matched on meaning, so "part payment" is found when you ask about a short payment.</p>
            </li>
            <li>
              <h3>Follow the connections</h3>
              <p>Names, amounts and dates are linked across documents, up to three steps: vendor, invoice, payment.</p>
            </li>
            <li>
              <h3>Keep the strongest evidence</h3>
              <p>Weak or unrelated links are filtered out before an answer is written.</p>
            </li>
            <li>
              <h3>Answer with citations</h3>
              <p>Each claim carries a citation to its passage. Citations that don't match retrieved pages are removed.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="not-title">
        <div className="shell split">
          <div>
            <h2 id="not-title">What it doesn't do</h2>
            <p className="lede" style={{ marginTop: 16 }}>
              Clear limits are part of why you can trust it.
            </p>
          </div>
          <ul className="ruled">
            <li>
              <h3>It doesn't sign anything off</h3>
              <p>It finds and cites evidence. Materiality, sampling and the audit opinion remain your professional judgement.</p>
            </li>
            <li>
              <h3>It doesn't file returns</h3>
              <p>It reads GST and tax documents but doesn't connect to the GST portal or file anything.</p>
            </li>
            <li>
              <h3>It doesn't connect to Tally live</h3>
              <p>You export from Tally; nothing is installed on the client's system.</p>
            </li>
            <li>
              <h3>It can be wrong</h3>
              <p>Answers are written by AI. That's why every claim points to a page you can open and check.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section section-band" aria-labelledby="data-title">
        <div className="shell split">
          <div>
            <h2 id="data-title">Where client data goes</h2>
          </div>
          <div className="measure">
            <p>
              Each firm gets its own deployment. Documents and their index stay there. To write an answer, the few
              passages relevant to your question are sent to our AI provider; whole documents are not.
            </p>
            <p style={{ marginTop: 14 }}>
              For firms that need nothing to leave their own infrastructure, the Private plan runs the AI model on a
              server you control.
            </p>
            <div className="hero-actions">
              <ButtonLink to="/privacy" variant="quiet">
                Read the privacy policy
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <ClosingBand />
    </>
  );
};

export default HowItWorks;
