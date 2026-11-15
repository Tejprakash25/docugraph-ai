// src/components/Button.tsx
import React from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'quiet';

interface ButtonLinkProps {
  to: string;
  variant?: Variant;
  children: React.ReactNode;
}

/** A link that looks like a button. External and mailto/tel links use a plain anchor. */
export const ButtonLink: React.FC<ButtonLinkProps> = ({ to, variant = 'primary', children }) => {
  const className = `btn btn-${variant}`;
  if (/^(https?:|mailto:|tel:)/.test(to)) {
    const external = to.startsWith('http');
    return (
      <a className={className} href={to} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link className={className} to={to}>
      {children}
    </Link>
  );
};

export default ButtonLink;
