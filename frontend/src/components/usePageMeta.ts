// src/components/usePageMeta.ts
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../site';

interface PageMeta {
  title: string;
  description: string;
  noIndex?: boolean;
}

function setMeta(selector: string, attribute: string, value: string, create: () => HTMLElement) {
  let element = document.head.querySelector<HTMLElement>(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

/** Sets the title, description, canonical URL and robots tag for the current route. */
export function usePageMeta({ title, description, noIndex = false }: PageMeta) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = `${title} | ${site.product}`;
    const url = `${site.url}${pathname === '/' ? '/' : pathname}`;
    const meta = (key: string, attr = 'name') => () => {
      const element = document.createElement('meta');
      element.setAttribute(attr, key);
      return element;
    };
    setMeta('meta[name="description"]', 'content', description, meta('description'));
    setMeta('meta[property="og:title"]', 'content', title, meta('og:title', 'property'));
    setMeta('meta[property="og:description"]', 'content', description, meta('og:description', 'property'));
    setMeta('meta[property="og:url"]', 'content', url, meta('og:url', 'property'));
    setMeta('link[rel="canonical"]', 'href', url, () => {
      const link = document.createElement('link');
      link.rel = 'canonical';
      return link;
    });
    setMeta('meta[name="robots"]', 'content', noIndex ? 'noindex, nofollow' : 'index, follow', meta('robots'));
  }, [title, description, noIndex, pathname]);
}
