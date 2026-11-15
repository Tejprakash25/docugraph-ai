// src/components/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/GoodladTwinstars_logo.svg';
import { site } from '../site';

export const Footer: React.FC = () => (
  <footer className="site-footer">
    <div className="shell">
      <div className="footer-grid">
        <div className="footer-brand">
          <img src={logo} alt={site.company} width={113} height={36} />
          <p>
            {site.product} finds and cites audit evidence in a client's invoices, bank statements and agreements.
            Built in {site.city}.
          </p>
        </div>

        <div>
          <h2>Product</h2>
          <ul>
            <li><Link to="/how-it-works">How it works</Link></li>
            <li><Link to="/pricing">Pricing</Link></li>
            <li><Link to="/workspace">Workspace</Link></li>
          </ul>
        </div>

        <div>
          <h2>Company</h2>
          <ul>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/pilot">Book a pilot</Link></li>
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a href={site.phoneHref}>{site.phoneDisplay}</a></li>
            <li><a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          </ul>
        </div>

        <div>
          <h2>Legal</h2>
          <ul>
            <li><Link to="/terms">Terms of service</Link></li>
            <li><Link to="/privacy">Privacy policy</Link></li>
            <li><Link to="/cookies">Cookie policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-base">
        <span>© 2026 {site.company}. All rights reserved.</span>
        <span>{site.city}, India</span>
      </div>
    </div>
  </footer>
);

export default Footer;
