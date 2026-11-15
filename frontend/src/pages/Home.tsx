// src/pages/Home.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ButtonLink } from '../components/Button';
import { ClosingBand } from '../components/ClosingBand';
import { EvidenceSheet } from '../components/EvidenceSheet';
import { usePageMeta } from '../components/usePageMeta';
import { site } from '../site';

const questions = [
  {
    title: 'Invoices',
    items: [
      'Was invoice INV-0418 paid in full?',
      'Which invoices bill a rate above the agreed price?',
      'Does the GSTIN on this invoice match our vendor master?',
    ],
  },
  {
    title: 'Bank statements',
    items: [
      'Which payments to Sharma Traders went out in August?',
      'Is there an invoice behind the ₹42,480 paid to Om Logistics?',
      'When did the client receive the advance from this customer?',
    ],
  },
  {
    title: 'Agreements',
    items: [
      'What price per crate does the supply agreement fix?',
      'Are deductions allowed without a credit note?',
      'When does this agreement end, and who signed it?',
    ],
  },
  {
    title: 'Tally and Excel exports',
    items: [
      'Which payment vouchers have no invoice number in the narration?',
      'What did the Day Book record for INV-0431?',
      'Which ledger was debited for freight in August?',
    ],
  },
];

export const Home: React.FC = () => {
  usePageMeta({
    title: 'Audit evidence, found and cited in minutes',
    description:
      'For CA firms in Pune. Upload a client’s invoices, bank statements, agreements and Tally exports, ask what you need to check, and see the page every answer came from.',
  });

  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <div>
            <span className="kicker">For CA firms in Pune</span>
            <h1>Audit evidence, found and cited in minutes.</h1>
            <p className="lede" style={{ marginTop: 22, maxWidth: '34rem' }}>
              Upload a client's invoices, bank statements and agreements. Ask what you need to check. Every answer
              shows the document and page it came from, so your team can verify it in one look.
            </p>
            <div className="hero-actions">
              <ButtonLink to="/pilot">Book a pilot visit</ButtonLink>
              <ButtonLink to="/how-it-works" variant="quiet">
                See how it works
              </ButtonLink>
            </div>
            <p className="hero-note">
              Pilot: {site.pilot.price} for one client's audit file. If it doesn't save your team time, don't continue.
            </p>
          </div>
          <EvidenceSheet />
        </div>
      </section>

      <section className="section section-band" aria-labelledby="problem-title">
        <div className="shell split">
          <div>
            <h2 id="problem-title">The afternoon you spend matching</h2>
            <p className="lede" style={{ marginTop: 16 }}>
              An invoice in one PDF, the payment in a bank statement, the agreed rate in a contract signed months ago.
              Your team opens all three, scrolls, compares, and writes the working paper by hand.
            </p>
          </div>
          <ul className="ruled">
            <li>
              <h3>Spread across files</h3>
              <p>The facts behind one audit point usually sit in three or four different documents.</p>
            </li>
            <li>
              <h3>Search needs the exact word</h3>
              <p>Ctrl+F misses "short payment" when the statement says "part payment".</p>
            </li>
            <li>
              <h3>Chatbots can't be cited</h3>
              <p>A confident answer without a page number is no use in a working paper.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="how-title">
        <div className="shell">
          <div className="section-head">
            <h2 id="how-title">Three steps, no new habits</h2>
            <p className="lede">Your team keeps its process. DocuGraph does the finding.</p>
          </div>
          <ol className="steps">
            <li>
              <h3>Add the client file</h3>
              <p>Invoices, bank statements and agreements as PDFs. Tally Day Book and Excel exports are converted during setup.</p>
            </li>
            <li>
              <h3>Ask in plain English</h3>
              <p>"Was INV-0418 paid in full?" No query language, no templates.</p>
            </li>
            <li>
              <h3>Check the cited page</h3>
              <p>Each claim links to its document, page and passage. If the file doesn't hold the answer, it says so.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section section-band" aria-labelledby="ask-title">
        <div className="shell">
          <div className="section-head">
            <h2 id="ask-title">What your team can ask</h2>
            <p className="lede">Real questions from a vouching and verification checklist, answered from the client's own documents.</p>
          </div>
          <div className="ask-grid">
            {questions.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="trust-title">
        <div className="shell split">
          <div>
            <h2 id="trust-title">Built for work you sign off on</h2>
            <p className="lede" style={{ marginTop: 16 }}>
              DocuGraph finds and cites the evidence. The audit judgement stays with your team.
            </p>
            <p style={{ marginTop: 22 }}>
              <Link className="text-link" to="/privacy">
                Read how we handle client data
              </Link>
            </p>
          </div>
          <ul className="ruled">
            <li>
              <h3>Every answer is cited</h3>
              <p>Citations can only point to passages actually retrieved for your question. Anything else is removed.</p>
            </li>
            <li>
              <h3>"Not found" beats a guess</h3>
              <p>When the documents don't support an answer, you're told plainly instead of being given a plausible one.</p>
            </li>
            <li>
              <h3>One deployment per firm</h3>
              <p>Your firm's documents sit in their own deployment, separate from every other customer.</p>
            </li>
            <li>
              <h3>Set up in person</h3>
              <p>We come to your office in Pune, load the first file with you and stay until your team is comfortable.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section section-band" aria-labelledby="pilot-title">
        <div className="shell split">
          <div>
            <h2 id="pilot-title">The pilot: one audit file, 30 days</h2>
            <p className="lede" style={{ marginTop: 16 }}>
              You don't buy software. You test one result on one real file.
            </p>
            <ol className="steps" data-labels style={{ ['--count' as string]: 1, marginTop: 32 }}>
              <li data-when="Day 1">
                <h3>We set up with you</h3>
                <p>A visit to your office. We load one client's audit file and agree how we'll measure time saved.</p>
              </li>
              <li data-when="Days 2 to 29">
                <h3>Your team uses it on real checks</h3>
                <p>Vouching, verification, agreement terms. We're a phone call away.</p>
              </li>
              <li data-when="Day 30">
                <h3>You decide</h3>
                <p>We compare hours with your usual effort on a similar file. Continue only if it saved time.</p>
              </li>
            </ol>
          </div>
          <div className="offer">
            <p className="offer-price">
              {site.pilot.price}
              <small>
                for {site.pilot.days} days, plus {site.pilot.setup} one-time setup. GST extra.
              </small>
            </p>
            <ul className="ticks">
              <li>One client's audit file, up to {site.pilot.pages} pages</li>
              <li>Up to {site.pilot.questions} questions from your team</li>
              <li>Tally and Excel exports prepared for you</li>
              <li>Setup and training at your office</li>
            </ul>
            <p className="promise">If it doesn't save your team time, don't continue. No further charges.</p>
            <div className="hero-actions">
              <ButtonLink to="/pilot">Book a pilot visit</ButtonLink>
              <ButtonLink to="/pricing" variant="quiet">
                See all plans
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <ClosingBand />
    </>
  );
};

export default Home;
