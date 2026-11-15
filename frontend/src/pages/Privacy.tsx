// src/pages/Privacy.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../components/usePageMeta';
import { site } from '../site';

export const Privacy: React.FC = () => {
  usePageMeta({
    title: 'Privacy policy',
    description: `How ${site.company} handles personal data and client documents in ${site.product}, under India's Digital Personal Data Protection Act, 2023.`,
  });

  return (
    <>
      <section className="page-head">
        <div className="shell legal">
          <span className="kicker">Legal</span>
          <h1>Privacy policy</h1>
          <p className="updated">Last updated {site.legalUpdated}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 24 }}>
        <article className="shell legal">
          <p>
            This policy explains how {site.company} handles data in {site.product} and on this website, in line with
            India's Digital Personal Data Protection Act, 2023. In short: your documents stay yours, we never sell data,
            and we never use your documents to train AI models.
          </p>

          <h2>1. Our two roles</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">Our role</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Documents your firm adds, and the questions and answers about them</td>
                <td>
                  We process them only on your firm's instructions. Your firm decides what is added and is the data
                  fiduciary for any personal data in it.
                </td>
              </tr>
              <tr>
                <td>Your account and contact details, and messages you send us</td>
                <td>We decide how this is used, as described below.</td>
              </tr>
            </tbody>
          </table>

          <h2>2. What we collect</h2>
          <ul>
            <li>Account details: name, work email, phone number, firm name and role.</li>
            <li>Documents your firm adds, the questions asked and the answers generated.</li>
            <li>Service logs: time, user and action, used for security and support. Logs don't contain document text.</li>
            <li>Messages you send us by email, phone or the pilot request form.</li>
          </ul>

          <h2>3. How we use it</h2>
          <p>
            Only to run the service: reading and indexing documents, answering questions with citations, support,
            billing and security. We don't use it for advertising and we don't sell it.
          </p>

          <h2>4. Who else processes it</h2>
          <ul>
            <li>
              <strong>Hosting provider:</strong> runs your firm's deployment and stores its documents and index.
            </li>
            <li>
              <strong>AI providers (Pilot and Firm plans):</strong> to write an answer, the few passages relevant to a
              question are sent to our AI provider. Whole documents are not sent. These providers may process passages
              outside India. On the Private plan, the AI model runs on infrastructure you control and nothing is sent
              out.
            </li>
          </ul>
          <p>We'll name our current providers on request and tell you before adding a new one.</p>

          <h2>5. Security</h2>
          <p>
            Each firm has a separate deployment, accessible only to its own users. Connections are encrypted, admin
            access is restricted and backups are taken regularly. Answers can only cite passages retrieved for that
            question.
          </p>

          <h2>6. How long we keep data</h2>
          <p>
            We keep data while your plan is active. When it ends, or when a pilot isn't continued, we delete documents
            and their index from the deployment and from backups within 60 days, unless the law requires us to keep
            them.
          </p>

          <h2>7. Your rights</h2>
          <p>
            You can ask to see, correct, export or delete your personal data. Your firm can ask us to delete any
            document at any time. Email us and we'll respond within 30 days. If a client of your firm contacts us about
            their data, we'll pass the request to your firm.
          </p>

          <h2>8. Cookies</h2>
          <p>
            This website sets no cookies and uses no analytics or advertising trackers. See our{' '}
            <Link className="text-link" to="/cookies">cookie policy</Link>.
          </p>

          <h2>9. Changes</h2>
          <p>We'll email customers at least 15 days before a material change to this policy.</p>

          <h2>10. Grievance contact</h2>
          <p>
            For any privacy question or complaint, contact {site.company}, {site.city}, India:{' '}
            <a className="text-link" href={`mailto:${site.email}`}>{site.email}</a>,{' '}
            <a className="text-link" href={site.phoneHref}>{site.phoneDisplay}</a>.
          </p>
        </article>
      </section>
    </>
  );
};

export default Privacy;
