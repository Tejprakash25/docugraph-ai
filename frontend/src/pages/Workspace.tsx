// src/pages/Workspace.tsx
// The working app: add documents and ask cited questions against the running backend.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError, type IngestResponse, type QueryResponse, toDocumentId } from '../api';
import { usePageMeta } from '../components/usePageMeta';
import { apiUrl } from '../site';

const documentTypes = [
  { value: 'invoice', label: 'Invoice' },
  { value: 'bank_statement', label: 'Bank statement' },
  { value: 'agreement', label: 'Agreement' },
  { value: 'ledger', label: 'Ledger or Tally export' },
  { value: 'other', label: 'Other' },
];

const examples = [
  'Was Sharma Traders invoice INV-0418 paid in full?',
  'What price per crate does the supply agreement fix?',
  'Is there an invoice for the payment to Om Logistics?',
  'When is payment due under the supply agreement?',
];

type Health = { state: 'checking' | 'ok' | 'partial' | 'down'; text: string };

/** Replace [chunk_id] markers with numbered citations in the order the backend returned them. */
function renderAnswer(answer: string, order: Map<string, number>): React.ReactNode[] {
  return answer.split(/(\[[A-Za-z0-9][A-Za-z0-9_-]{0,127}\])/g).map((part, index) => {
    const number = order.get(part.slice(1, -1));
    if (!number) return part;
    return (
      <a key={index} className="cite" href={`#source-${number}`} aria-label={`source ${number}`}>
        {number}
      </a>
    );
  });
}

export const Workspace: React.FC = () => {
  usePageMeta({
    title: 'Workspace',
    description: 'Add a client’s documents and ask questions with cited answers.',
    noIndex: true,
  });

  const [health, setHealth] = useState<Health>({ state: 'checking', text: 'Checking the service…' });
  const [file, setFile] = useState<File | null>(null);
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('invoice');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [documents, setDocuments] = useState<IngestResponse[]>([]);
  const [scope, setScope] = useState('');
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState('');
  const [result, setResult] = useState<QueryResponse | null>(null);

  const checkHealth = useCallback(async () => {
    setHealth({ state: 'checking', text: 'Checking the service…' });
    try {
      const response = await api.health();
      const down = Object.entries(response.services).filter(([, value]) => value === 'disconnected').map(([key]) => key);
      setHealth(
        down.length === 0
          ? { state: 'ok', text: 'Service ready' }
          : { state: 'partial', text: `Running with limits: ${down.join(' and ')} offline` },
      );
    } catch (error) {
      setHealth({ state: 'down', text: error instanceof ApiError ? error.message : 'Service unavailable' });
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const summary = await api.ingest(file, toDocumentId(docName || file.name), docType);
      setDocuments((current) => [summary, ...current.filter((doc) => doc.document_id !== summary.document_id)]);
      setFile(null);
      setDocName('');
      form.reset();
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'The document could not be added.');
    } finally {
      setUploading(false);
    }
  }

  async function ask(text: string) {
    const trimmed = text.trim();
    if (trimmed.length < 2) return;
    setQuestion(trimmed);
    setAsking(true);
    setAskError('');
    try {
      setResult(await api.query(trimmed, scope || undefined));
    } catch (error) {
      setAskError(error instanceof Error ? error.message : 'The question could not be answered.');
      setResult(null);
    } finally {
      setAsking(false);
    }
  }

  const order = useMemo(
    () => new Map((result?.citations || []).map((citation, index) => [citation.chunk_id, index + 1])),
    [result],
  );

  return (
    <>
      <section className="page-head">
        <div className="shell" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20, alignItems: 'end' }}>
          <div className="measure">
            <span className="kicker">Workspace</span>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)' }}>Ask the client file</h1>
            <p className="lede">Add the documents, then ask what you need to check. Answers cite the page they came from.</p>
          </div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <span className="status-dot" data-state={health.state} role="status">
              {health.text}
            </span>
            <button type="button" className="btn btn-quiet" onClick={() => void checkHealth()}>
              Check again
            </button>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 40 }}>
        <div className="shell workspace-grid">
          <aside>
            <form className="panel form" onSubmit={handleUpload} aria-labelledby="add-title">
              <h2 id="add-title">Add a document</h2>
              <div className="field">
                <label htmlFor="file">PDF file</label>
                <input
                  id="file"
                  type="file"
                  accept="application/pdf,.pdf"
                  required
                  onChange={(event) => {
                    const chosen = event.target.files?.[0] || null;
                    setFile(chosen);
                    if (chosen && !docName) setDocName(toDocumentId(chosen.name));
                  }}
                />
                <small>
                  Tally or Excel export? Convert it first with the preparation tool (see the README), then add the PDF.
                </small>
              </div>
              <div className="field">
                <label htmlFor="docname">Document name</label>
                <input
                  id="docname"
                  value={docName}
                  onChange={(event) => setDocName(event.target.value)}
                  placeholder="invoice_inv_0418"
                  maxLength={128}
                />
                <small>Saved as {toDocumentId(docName || file?.name || 'document')}. Reusing a name replaces that document.</small>
              </div>
              <div className="field">
                <label htmlFor="doctype">Type</label>
                <select id="doctype" value={docType} onChange={(event) => setDocType(event.target.value)}>
                  {documentTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn btn-primary" type="submit" disabled={!file || uploading}>
                {uploading ? 'Adding document…' : 'Add document'}
              </button>
              {uploadError && (
                <p className="notice notice-error" role="alert">
                  {uploadError}
                </p>
              )}
            </form>

            <div className="panel">
              <h2>Added this session</h2>
              {documents.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>
                  Nothing added yet. Documents added earlier are still searchable when you ask about all documents.
                </p>
              ) : (
                <ul className="doc-list">
                  {documents.map((doc) => (
                    <li key={doc.document_id}>
                      <span>{doc.document_id}</span>
                      <span>
                        {doc.pages} {doc.pages === 1 ? 'page' : 'pages'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>

          <div>
            <form
              className="panel form"
              onSubmit={(event) => {
                event.preventDefault();
                void ask(question);
              }}
              aria-labelledby="ask-title"
            >
              <h2 id="ask-title">Ask a question</h2>
              <div className="field">
                <label htmlFor="question" className="sr-only">
                  Question
                </label>
                <textarea
                  id="question"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Was invoice INV-0418 paid in full?"
                  maxLength={2000}
                  required
                  minLength={2}
                />
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="scope">Search in</label>
                  <select id="scope" value={scope} onChange={(event) => setScope(event.target.value)}>
                    <option value="">All documents</option>
                    {documents.map((doc) => (
                      <option key={doc.document_id} value={doc.document_id}>
                        {doc.document_id}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field" style={{ alignContent: 'end' }}>
                  <button className="btn btn-primary" type="submit" disabled={asking || question.trim().length < 2}>
                    {asking ? 'Finding evidence…' : 'Ask'}
                  </button>
                </div>
              </div>
              <div>
                <span className="field-label" style={{ display: 'block', marginBottom: 10 }}>
                  Try a question from the sample file
                </span>
                <div className="chips">
                  {examples.map((example) => (
                    <button key={example} type="button" className="chip" onClick={() => void ask(example)}>
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </form>

            <div className="panel" aria-live="polite" aria-busy={asking}>
              <h2>Answer</h2>
              {askError && (
                <p className="notice notice-error" role="alert">
                  {askError}
                </p>
              )}
              {!result && !askError && (
                <p className="empty">
                  Ask a question to see the answer here, with each claim linked to its page. New here? Load the sample
                  client file with <code>scripts/demo_audit.py</code>, then try one of the questions above.
                </p>
              )}
              {result && (
                <>
                  <p className="answer">{renderAnswer(result.answer, order)}</p>
                  {result.citations.length === 0 ? (
                    <p className="notice" style={{ marginTop: 16 }}>
                      No cited evidence came back for this question. Treat it as not found in these documents.
                    </p>
                  ) : (
                    <ol className="citations" aria-label="Sources">
                      {result.citations.map((citation, index) => (
                        <li key={citation.chunk_id} id={`source-${index + 1}`} className="citation">
                          <span className="cite" aria-hidden="true">
                            {index + 1}
                          </span>
                          <strong>
                            {citation.document_id || citation.chunk_id}
                            {citation.pages.length > 0 &&
                              `, ${citation.pages.length > 1 ? 'pages' : 'page'} ${citation.pages.join(', ')}`}
                          </strong>
                          {citation.excerpt && <p>“{citation.excerpt}”</p>}
                        </li>
                      ))}
                    </ol>
                  )}
                  <div className="meter">
                    <span>Confidence {Math.round(result.confidence * 100)}%</span>
                    <span>Answered by {result.synthesis_provider === 'fallback' ? 'offline fallback' : result.synthesis_provider}</span>
                  </div>
                </>
              )}
            </div>
            <p className="updated">
              Connected to {apiUrl}. Answers are written by AI from your documents; check the cited page before relying
              on one. <Link className="text-link" to="/how-it-works">How answers work</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Workspace;
