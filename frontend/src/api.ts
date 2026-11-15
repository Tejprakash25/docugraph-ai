// src/api.ts
// Typed client for the existing backend endpoints. The contracts mirror
// backend/api/models.py; nothing here changes how the engine works.
import { apiUrl } from './site';

export interface HealthResponse {
  status: 'healthy' | 'degraded';
  version: string;
  services: Record<string, string>;
}

export interface IngestResponse {
  status: string;
  document_id: string;
  chunks_created: number;
  entities_extracted: number;
  relationships_extracted: number;
  avg_confidence: number;
  pages: number;
  processing_time_seconds: number;
}

export interface Citation {
  chunk_id: string;
  document_id: string;
  pages: number[];
  excerpt: string;
  score: number;
}

export interface QueryResponse {
  status: string;
  query: string;
  answer: string;
  citations: Citation[];
  confidence: number;
  synthesis_provider: string;
  citation_coverage: number;
}

export class ApiError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiUrl}${path}`, init);
  } catch {
    throw new ApiError(
      `Can't reach the DocuGraph service at ${apiUrl}. Start it with "docker compose up -d", then try again.`,
    );
  }
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    /* non-JSON error page */
  }
  if (!response.ok) {
    const message = (body as { error?: string } | null)?.error;
    throw new ApiError(message || `The service returned an error (${response.status}).`);
  }
  return body as T;
}

export const api = {
  health: () => request<HealthResponse>('/health'),
  ingest: (file: File, documentId: string, documentType: string) => {
    const form = new FormData();
    form.append('document_id', documentId);
    form.append('document_type', documentType);
    form.append('file', file);
    return request<IngestResponse>('/ingest', { method: 'POST', body: form });
  },
  query: (query: string, documentId?: string) =>
    request<QueryResponse>('/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(documentId ? { query, document_id: documentId, top_k: 8 } : { query, top_k: 8 }),
    }),
};

/** Same rule as the backend: letters, numbers, underscores and hyphens, starting with a letter or number. */
export function toDocumentId(name: string): string {
  return (
    name
      .replace(/\.pdf$/i, '')
      .replace(/[^A-Za-z0-9_-]+/g, '_')
      .replace(/^[_-]+|_+$/g, '')
      .slice(0, 128) || 'document'
  );
}
