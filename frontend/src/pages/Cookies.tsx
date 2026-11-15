// src/pages/Cookies.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../components/usePageMeta';
import { site } from '../site';

export const Cookies: React.FC = () => {
  usePageMeta({
    title: 'Cookie policy',
    description: `${site.product} sets no cookies and uses no trackers. Here is what the website does load.`,
  });

  return (
    <>
      <section className="page-head">
        <div className="shell legal">
          <span className="kicker">Legal</span>
          <h1>Cookie policy</h1>
          <p className="updated">Last updated {site.legalUpdated}</p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 24 }}>
        <article className="shell legal">
          <p>
            This website and the {site.product} workspace set no cookies. There's no analytics, no advertising and no
            tracking pixels, so there is nothing to accept or decline.
          </p>

          <h2>What the website does load</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">What</th>
                <th scope="col">Why</th>
                <th scope="col">What it sees</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Google Fonts</td>
                <td>Displays the Zilla Slab and Public Sans typefaces.</td>
                <td>Your IP address and browser details, as with any web request. Google states it doesn't set cookies for Fonts.</td>
              </tr>
              <tr>
                <td>Your firm's {site.product} service</td>
                <td>The workspace sends your documents and questions to your firm's own deployment.</td>
                <td>Covered by our <Link className="text-link" to="/privacy">privacy policy</Link>.</td>
              </tr>
            </tbody>
          </table>

          <h2>Browser storage</h2>
          <p>
            The workspace keeps the list of documents you added only in the open page. Nothing is saved in cookies,
            local storage or session storage, and closing the tab clears it.
          </p>

          <h2>If this changes</h2>
          <p>
            If we ever add cookies or analytics, we'll update this page first and ask for consent where the law
            requires it.
          </p>

          <h2>Contact</h2>
          <p>
            Questions: <a className="text-link" href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </article>
      </section>
    </>
  );
};

export default Cookies;
