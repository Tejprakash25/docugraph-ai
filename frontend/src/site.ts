// src/site.ts
// One place for facts that appear on several pages. Change them here only.

export const site = {
  product: 'DocuGraph AI',
  company: 'Goodlad Twinstars',
  city: 'Pune, Maharashtra',
  email: 'tejprakashmirashi25@gmail.com',
  phoneDisplay: '+91 73789 65050',
  phoneHref: 'tel:+917378965050',
  linkedin: 'https://www.linkedin.com/in/tejprakash-mirashi-06781a2a0',
  // Change this when the production domain is live; robots.txt and sitemap.xml use the same value.
  url: 'https://goodladtwinstars.com',
  legalUpdated: '15 November 2026',
  pilot: {
    price: '₹15,000',
    setup: '₹5,000',
    days: 30,
    pages: '1,000',
    questions: '1,500',
  },
  firmPlan: {
    price: '₹22,000',
    pages: '5,000',
    questions: '3,000',
  },
} as const;

// The backend API. Set VITE_API_URL in the project .env for other machines.
export const apiUrl: string = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');
