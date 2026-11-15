// src/components/ClosingBand.tsx
import React from 'react';
import { ButtonLink } from './Button';
import { site } from '../site';

interface ClosingBandProps {
  title?: string;
  body?: string;
}

export const ClosingBand: React.FC<ClosingBandProps> = ({
  title = 'Bring one audit file. We’ll check it with you.',
  body = `We visit your office in ${site.city.split(',')[0]}, load one client's documents and work through real checks with your team. ${site.pilot.price} for ${site.pilot.days} days.`,
}) => (
  <section className="section closing" aria-labelledby="closing-title">
    <div className="shell closing-inner">
      <div className="measure">
        <h2 id="closing-title">{title}</h2>
        <p className="lede" style={{ marginTop: 14 }}>
          {body}
        </p>
      </div>
      <div className="hero-actions" style={{ marginTop: 0 }}>
        <ButtonLink to="/pilot">Book a pilot visit</ButtonLink>
        <ButtonLink to={`mailto:${site.email}`} variant="quiet">
          Email us
        </ButtonLink>
      </div>
    </div>
  </section>
);

export default ClosingBand;
