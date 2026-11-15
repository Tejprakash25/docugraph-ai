// src/pages/NotFound.tsx
import React from 'react';
import { ButtonLink } from '../components/Button';
import { usePageMeta } from '../components/usePageMeta';

export const NotFound: React.FC = () => {
  usePageMeta({ title: 'Page not found', description: 'This page does not exist.', noIndex: true });

  return (
    <section className="section">
      <div className="shell measure">
        <h1>Not found</h1>
        <p className="lede" style={{ marginTop: 16 }}>
          There's no page at this address. It may have moved, or the link may be mistyped.
        </p>
        <div className="hero-actions">
          <ButtonLink to="/">Go to the home page</ButtonLink>
          <ButtonLink to="/pilot" variant="quiet">
            Book a pilot
          </ButtonLink>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
