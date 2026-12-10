# DocuGraph AI: Provenance-Preserving Hybrid Graph-Vector Retrieval for Auditable Document Question Answering

**[Author 1 Name], [Author 2 Name], [Author 3 Name], [Author 4 Name], [Guide / Mentor Name]**  
[Department of Computer Engineering],  
[College / Institution Name, Pune, India]

**Abstract -** Financial audit teams routinely check claims that span invoices, bank statements, supply agreements, and accounting exports. Answering a single audit question often requires matching values across separate files while keeping a direct trail back to the exact document and page. Standard vector search locates semantically similar passages but has no explicit model of entity relationships. Graph traversal captures typed links across entities, yet unconstrained queries can pull noisy paths whose source text is hard to verify. This paper presents DocuGraph AI, an implemented document question-answering system that pairs page-aware PDF chunking and confidence-scored entity-relation extraction with dual-store indexing in Qdrant and Neo4j. Optional Groq and Gemini providers support extraction and answer synthesis, with deterministic local fallbacks when external APIs are offline. At query time, a safe translator maps the question onto a fixed, parameterized Cypher template bounded to three hops and fifty rows, while Qdrant returns semantic chunk candidates. A path rethinking stage scores candidate graph paths using query-path cosine similarity and edge-confidence products, promotes provenance-linked chunks, and hydrates graph-only hits from Neo4j. A citation allowlist permits only chunk identifiers returned during the current query and redacts raw source text from normal API responses. A separate local preprocessor converts Tally XML, Excel (.xlsx), and CSV exports into self-describing, page-numbered PDFs without changing the ingestion API. We also define a reproducible 50-question, 10-document evaluation protocol comparing vector-only, graph-only, and hybrid retrieval. Because that benchmark has not yet been executed, no comparative accuracy or latency numbers are claimed here; the system locates and cites evidence for human reviewers and does not make audit judgments.

**Index Terms -** Retrieval-augmented generation, knowledge graphs, hybrid graph-vector retrieval, document question answering, provenance tracking, citation allowlisting, financial audit evidence.

*Source code and reproducibility artifacts: [Insert Public Repository URL]*

## I. INTRODUCTION

Statutory and tax audits for small and medium enterprises depend on vouching and cross-verification across heterogeneous client files. In a typical engagement handled by a Chartered Accountancy (CA) firm, an audit assistant must check whether a supplier invoice matches the rate fixed in a signed supply agreement, whether the bank statement reflects the full payment, and whether the Tally Day Book records the same vendor GSTIN and voucher amount. These facts sit in separate files created by different software systems. Searching manually across hundreds of pages consumes audit hours and invites oversight errors during peak filing seasons.

Retrieval-augmented generation (RAG) connects a language model to external documents at answer time so responses stay grounded in supplied files. Dense vector search retrieves passages with high semantic similarity to a natural-language question, which handles paraphrased wording better than strict keyword matching. Knowledge graphs represent entities and labeled relationships explicitly [1], [13], supporting multi-hop questions that link a party, an invoice number, a contract clause, and a payment entry [4], [7], [10].

### A. Problem Statement

Applying generic RAG pipelines to financial audit files exposes three practical failures. First, dense vector retrieval splits records into isolated text chunks and loses structural links between entities that appear across separate documents. Second, graph-based pipelines that let a language model generate raw database queries risk syntax errors, unbounded graph traversals, and query injection, while unverified graph answers often detach claims from their originating page numbers. Third, standard chat interfaces display fluent prose with fabricated or stale citation tags, and model-reported confidence values are frequently misread as calibrated probabilities. For audit work, a reviewer must be able to open the exact source page behind every claim, and the system must abstain plainly when the uploaded files lack the required record.

### B. Objectives

DocuGraph AI is designed around five concrete engineering objectives:

**O1 - Provenance-Preserving Dual Indexing:** extract page-aware text chunks from text-bearing PDFs and store dense 384-dimensional embeddings in Qdrant alongside document-scoped entities, typed relations, and chunk provenance in Neo4j.

**O2 - Safe Bounded Hybrid Retrieval:** combine vector similarity search with a fixed, parameterized Cypher template capped at three hops and fifty rows so user input is never executed as raw graph code.

**O3 - Transparent Path Rethinking and Hydration:** rank candidate graph paths using query-path cosine similarity and edge-confidence products, promote provenance-linked chunks, and hydrate graph-only hits with verified text and page numbers.

**O4 - Citation Allowlisting and Graceful Fallback:** restrict answer citations strictly to chunk identifiers returned by the current query, redact raw source text from public API arrays, and fall back from Groq to Gemini to deterministic local logic when external APIs fail.

**O5 - Accounting Export Compatibility and Reproducible Evaluation:** normalize Tally XML, Excel (.xlsx), and CSV exports into self-describing, page-numbered PDFs locally, and define a preregistered benchmark protocol to measure retrieval and citation quality without inflating unverified claims.

### C. Summary of Contributions

This paper documents an implemented system and an evaluation plan rather than completed comparative benchmarks. Its four engineering contributions are: (1) an end-to-end hybrid retrieval architecture joining Qdrant vector search with document-scoped, parameterized Neo4j traversal and provenance-chunk promotion; (2) a citation resolver and response redactor that enforce current-query chunk allowlisting and bounded excerpts; (3) an offline preparation utility that converts Tally XML, XLSX, and CSV accounting exports into page-numbered PDFs accepted by the unchanged PDF ingestion endpoint; and (4) a controlled 50-question, 10-document evaluation protocol paired with 19 automated backend contract tests covering API validation, graph scoping, chunk hydration, and export conversion.

## II. LITERATURE SURVEY

We review thirteen peer-reviewed papers, preprints, and theses spanning knowledge-graph foundations, LLM-KG integration, hybrid GraphRAG retrieval, multi-hop path planning, multimodal document processing, and verifiable knowledge governance.

### A. Knowledge Graphs and Large Language Model Integration

Ji et al. [1] surveyed knowledge-graph representation learning, knowledge acquisition, completion, temporal graphs, and real-world applications, framing graphs as structured stores of typed entities and relations. Pan et al. [13] organized the integration of large language models and knowledge graphs into three paradigms: KG-enhanced LLMs, LLM-augmented KGs, and synergized LLM-KG frameworks. DocuGraph AI follows a retrieval-time integration pattern where optional LLMs assist entity extraction and answer synthesis while Qdrant and Neo4j stay external stores queried on demand. Unlike bidirectional co-training proposals in [13], keeping the graph external allows immediate updates when an auditor uploads a new client file.

Zhao et al. [12] studied information extraction from technical documents and stored domain knowledge graphs inside Neo4j, showing that explicit entity-relation schemas help structure technical corpora. Garimella et al. [3] examined automated enterprise multimodal knowledge-graph construction with modular refinement and human-in-the-loop feedback. DocuGraph AI adopts domain-oriented Neo4j storage similar to [12], but limits its current ingestion scope to extractable PDF text without claiming automated multimodal curation or interactive ontology editing as in [3].

### B. Hybrid and Graph-Augmented Retrieval

Combining dense vector search with graph traversal has attracted growing interest in document question answering. Cai and Zu [7] evaluated graph-augmented RAG for multimodal document QA, investigating how graph neighborhoods supplement chunk retrieval when answers span multiple sections. Rashmi and Upadhya [11] proposed a modality-aware hybrid retrieval architecture (MAHA) that links heterogeneous unstructured content through modality-tagged knowledge graphs. Parihar et al. [6] described a unified multimodal GenAI platform uniting GraphRAG multi-agent workflows with custom language models for enterprise document processing.

In legal retrieval, Choudhary et al. [8] combined lexical, dense, graph, and reranking signals in a multi-signal fusion pipeline for Swiss cross-lingual legal citation retrieval. While these systems share the broad motivation of fusing unstructured text with structured relations, they operate on different corpora, languages, and task definitions. Their reported metrics cannot be transferred directly to financial audit files, which motivates defining a dedicated audit benchmark before claiming comparative gains for DocuGraph AI.

### C. Multi-Hop Path Planning and Re-Ranking

Multi-hop question answering requires selecting coherent chains of edges rather than flooding the language model with every neighboring node. Alagha [10] introduced sequential path expansion with backtracking to prune irrelevant branches during multi-hop graph traversal. Chen et al. [4] proposed CoTPR, which couples chain-of-thought reasoning with path planning and retrieval for faithful knowledge-graph QA. DocuGraph AI takes a lighter, deterministic engineering path: it runs bounded Cypher traversal up to three hops, verbalizes each returned path into a sequence of entity and predicate labels, and computes a weighted sum of query-path cosine similarity and hop-normalized edge confidence. This heuristic is fast and inspectable, though it is not a learned planner or a reproduction of CoTPR [4].

### D. Multimodal Knowledge Bases and Visual Retrieval

Kim et al. [2] presented a taxonomy of knowledge bases for retrieval-augmented methods in vision, observing that many recent systems converge on dense encoders and vector databases while underusing explicit graph structure. Although surveys of visual and multimodal RAG [2], [3], [7], [11] point toward future handling of scanned invoices and embedded tables, DocuGraph AI currently processes extractable PDF text and normalized spreadsheet exports. Treating visual RAG literature as future design context keeps the boundary of the present release clear.

### E. Provenance, Governance and Verifiable Knowledge Systems

Cao et al. [9] analyzed knowledge representation and storage for large-scale intelligent models as a governance problem, separating representation, grounding, justification, and authority. They warned against functional collapse, where raw facts, domain rules, evidence passages, and institutional authority flatten into an undifferentiated prompt string. DocuGraph AI addresses grounding and traceability by attaching chunk identifiers, document identifiers, and page numbers to every Neo4j relation and Qdrant vector, and by stripping unreturned citations through an allowlist. Ibrahim et al. [5] studied Cyber-Physical GraphRAG with temporal freshness and safety filters for autonomous fleets; their real-time control domain differs sharply from static audit files, illustrating how safety constraints must match the deployment domain.

**TABLE I. MULTI-CRITERIA COMPARISON OF PRIOR GRAPH-RAG AND DOCUMENT QA SYSTEMS VS. DOCUGRAPH AI**

| System / Study | Domain & Modality | Retrieval Mechanism | Graph Safety & Bounds | Provenance & Citation Control | Fallback & Evaluation Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Zhao et al. [12] | Technical documents (text) | Domain IE + Neo4j KG lookup | Schema-guided Neo4j queries | Entity-level links; no chunk allowlist | Domain IE study; no LLM RAG |
| Alagha [10] | Structured KG multi-hop QA | Sequential path expansion + backtracking | Backtracking search pruning | KG path trace; no PDF page mapping | Evaluated on KG QA benchmarks |
| Garimella et al. [3] | Enterprise multimodal KG | Automated KG construction + refinement | Human-in-the-loop curation | Enterprise provenance concepts | Architecture & enterprise workflow |
| Rashmi & Upadhya [11] | Unstructured multimodal docs | Modality-aware KG + hybrid retrieval | Modality-filtered graph search | Cross-modal node references | Preprint (arXiv:2510.14592) |
| Parihar et al. [6] | Enterprise multimodal docs | GraphRAG + multi-agent custom LLMs | Agent-orchestrated graph calls | Multi-agent synthesis outputs | Reported on domain tasks |
| Choudhary et al. [8] | Swiss legal citations (cross-lingual) | Lexical + dense + graph + reranker | Citation graph traversal | Legal statute citation matching | Evaluated on Swiss legal data |
| Chen et al. [4] (CoTPR) | Knowledge graph QA | CoT path planning + faithful retrieval | Stepwise planned path pruning | Reasoning path grounding | Evaluated on KGQA datasets |
| Cai & Zu [7] | Multimodal document QA | Graph-augmented RAG | Neighborhood expansion | Document chunk alignment | Master's thesis evaluation |
| Ibrahim et al. [5] | Cyber-physical autonomous fleets | Temporal GraphRAG + safety filter | Real-time safety constraints | Temporal state tracking | Fleet simulation benchmarks |
| **DocuGraph AI (Ours)** | Audit PDFs + Tally/XLSX/CSV prep (text) | Qdrant vector + Neo4j graph + path rethinking | Fixed parameterized Cypher (<=3 hops, <=50 rows, doc scope) | Current-query [chunk_id] allowlist, page hydration, redaction | Groq->Gemini->local fallback; 19 unit tests; 50-Q eval planned |

**TABLE II. RESEARCH GAP SYNTHESIS MAPPED TO DOCUGRAPH AI DESIGN PRINCIPLES**

| Theme | Observed Gap in Prior Work | DocuGraph AI Design Principle |
| :--- | :--- | :--- |
| Query Safety | Free-form LLM Cypher generation risks syntax failures, injection, and unbounded hops | SafeCypherTranslator maps <=12 entity terms into one fixed, parameterized template (<=3 hops, <=50 rows) |
| Document Isolation | Cross-document leakage contaminates single-client or single-file verification | Strict document_id filtering in Qdrant payloads, Neo4j chunk prefixes, and final hydrated rows |
| Citation Integrity | LLMs hallucinate or carry over citation markers absent from retrieved passages | Citation resolver enforces a strict current-query [chunk_id] allowlist and strips unknown tags |
| Data Minimization | Public API responses dump full raw document chunks into client logs and UI state | _public_query_result() strips raw text/evidence and emits bounded <=240-char excerpts |
| Accounting Exports | Audit records arrive as Tally XML, Excel, and CSV rather than uniform PDFs | Offline prepare_audit_file.py converts rows into self-describing, page-numbered PDFs |
| Provider Resilience | Single-provider API outages or quota exhaustion break document workflows | Ordered cascade (Groq -> Gemini -> deterministic local fallback) keeps endpoints operational |
| Evaluation Honesty | Demo smoke tests or uncalibrated confidence scores are presented as accuracy proof | Separate fictional demo corpus from preregistered 50-Q / 10-doc paired ablation protocol |

## III. SOFTWARE REQUIREMENT SPECIFICATION

### A. Project Scope

DocuGraph AI is an evidence-discovery system designed for Chartered Accountancy firms and audit teams inspecting client records. Its implemented scope covers text-bearing PDFs (invoices, agreements, bank statements, and prepared ledgers) ingested via a FastAPI backend, indexed into Qdrant and Neo4j, and queried through a React/TypeScript workspace. A standalone local CLI utility converts Tally XML, Excel (.xlsx), and CSV exports into page-numbered PDFs before upload.

The project specification explicitly bounds what is outside the current release: optical character recognition (OCR) for scanned or Marathi-language invoices, native image-based table parsing, workspace user authentication and multi-tenant isolation, live benchmark results, and autonomous audit judgment. Every answer is presented as a traceable pointer to source pages for a qualified human reviewer.

### B. User Classes and Characteristics

- **Audit Assistants and Managers (Primary Users):** upload client PDFs or prepared accounting exports, ask plain-English vouching questions, inspect numbered citations and page excerpts, and verify discrepancies against original records.
- **CA Firm Partners (Buyers and Reviewers):** evaluate pilot time savings, review data-handling boundaries under India's Digital Personal Data Protection (DPDP) Act, 2023, and decide between hosted and private on-premise deployment.
- **System Operators and Researchers:** run local Docker Compose stacks, execute prepare_audit_file.py on anonymized exports, monitor /health storage status, and run the Phase 7 evaluation harness.

### C. Functional Requirements

- Validate document_id regex, .pdf file extension, PDF signature, and upload byte cap on POST /ingest.
- Extract text per page in memory with PyMuPDF and segment documents into 300-500 token chunks with 50-token overlap.
- Extract entities and typed relationships with confidence values in [0, 1] using Groq, Gemini, or deterministic local heuristics.
- Index chunk embeddings and page metadata in Qdrant while storing Document, Chunk, Entity, and provenance-linked relations in Neo4j.
- Expose GET /documents/{id}/stats for entity/relation counts and GET /health for dependency-aware Neo4j and Qdrant status.
- Execute bounded hybrid retrieval on POST /query with optional document_id scoping, path rethinking, and graph-only chunk hydration.
- Synthesize evidence-bounded answers with current-query [chunk_id] citation allowlisting and explicit abstention when evidence is missing.
- Convert Tally XML, XLSX, and CSV exports into self-describing, page-numbered PDFs offline via backend/tools/prepare_audit_file.py.

### D. Non-Functional Requirements

- **Security and Data Minimization:** Reject path-traversal identifiers (HTTP 422), enforce upload size ceilings (HTTP 413), never execute user text as Cypher, treat retrieved text as untrusted data during prompting, and strip full source chunks from public query responses.
- **Fault Tolerance:** Degrade smoothly when Neo4j, Qdrant, Groq, or Gemini is unavailable so vector fallback or deterministic synthesis prevents unhandled server crashes.
- **Traceability and Auditability:** Maintain immutable {document_id}_chunk_N keys across Qdrant and Neo4j so every returned citation resolves deterministically to a document and page set.
- **Reproducibility:** Keep retrieval parameters, model identifiers, and prompt configurations explicit in backend configuration so planned Phase 7 experiments can be reproduced cleanly.

## IV. ANALYSIS MODELS

### A. Software Development Life Cycle Model

DocuGraph AI follows an Incremental Software Development Life Cycle model organized into seven discrete engineering phases (Phases 1 through 6b completed, Phase 7 pending). Each phase delivers a testable vertical slice with automated unit tests before the next layer is attached.

### B. Reason for Choosing the Incremental Model

A hybrid graph-vector system couples distinct failure modes: PDF extraction quirks, LLM schema drift, graph traversal latency, cross-document leakage, and frontend citation rendering. Building the system incrementally isolated each boundary. For example, adding Tally XML and Excel support in Phase 6b as a standalone PDF preprocessor preserved the tested POST /ingest contract without modifying the vector or graph indexers. Similarly, fixing single-document scoping in Phase 4 required localized changes to query filtering rather than a full architectural rewrite.

### C. Increments of DocuGraph AI

- **Increment 1 (Foundation):** FastAPI application skeleton, environment settings, Docker Compose topology (FastAPI, Neo4j, Qdrant), and GET /health.
- **Increment 2 (Ingestion):** PyMuPDF page extraction, 300-500 token page-aware chunking, Groq/Gemini/local entity-relation extraction, and upload guards on POST /ingest.
- **Increment 3 (Indexing):** Neo4j provenance triplets, Qdrant 384-dimensional embeddings, GET /documents/{id}/stats, and storage-aware health checks.
- **Increment 4 (Hybrid Querying):** Bounded vector search, SafeCypherTranslator parameterized Neo4j search (<=3 hops), RRP-inspired path rethinking, chunk hydration, and strict document_id scoping.
- **Increment 5 (Synthesis):** Evidence-only synthesis cascade (Groq -> Gemini -> local fallback), [chunk_id] citation allowlisting, coverage calculation, and public payload redaction.
- **Increment 6 & 6b (Workspace & Audit Exports):** React/Vite/TypeScript/Tailwind workspace and website (10 pages), prepare_audit_file.py for Tally/XLSX/CSV, fictional sample audit corpus, and scripts/demo_audit.py.
- **Increment 7 (Planned Validation & Ship):** Live Neo4j/Qdrant integration tests, 50-question comparative benchmark, workspace authentication, and India-region cloud deployment.

## V. SYSTEM ARCHITECTURE AND ENGINEERING DESIGN

DocuGraph AI uses a decoupled five-tier architecture containerized with Docker Compose (Fig. 1). Separating presentation, API validation, ingestion/export preprocessing, hybrid retrieval/synthesis, and dual-store persistence keeps external LLM calls isolated behind explicit data boundaries and lets individual tiers fail safely without corrupting stored provenance.

> **Fig. 1.** Decoupled five-tier architecture of DocuGraph AI spanning the React/Vite Workspace (Tier 1), FastAPI Orchestration Gateway (Tier 2), Audit Export Preparation and Ingestion Pipeline (Tier 3), Hybrid Retrieval and Synthesis Engine (Tier 4), and Qdrant/Neo4j Persistence with Optional External LLM Boundary (Tier 5).

### A. Tier 1: Presentation Layer (React/Vite Audit Workspace)

The frontend is built with React, Vite, TypeScript, and Tailwind CSS, organized into ten routes (Home, HowItWorks, Pricing, About, Pilot, Workspace, Terms, Privacy, Cookies, and NotFound) along with robots.txt, sitemap.xml, and Vercel rewrite configuration. The operational core is /workspace (frontend/src/pages/Workspace.tsx), which polls GET /health on load to display live backend readiness and communicates with the API through a typed client (frontend/src/api.ts).

Inside /workspace, an auditor uploads text-bearing PDFs with a document type tag (invoice, bank_statement, agreement, ledger, or other), optionally locks a question to a single document_id, and submits plain-English checks. The answer renderer parses [chunk_id] markers returned by the backend and converts them into clickable numbered links anchored to a source list showing the document identifier, page numbers, and bounded text excerpt. When no cited evidence returns, the interface displays an explicit 'not found' state rather than a speculative answer. Visual graph widgets (vis.js) and dashboard metrics pages were intentionally deferred in Phase 6 because pilot feedback criteria prioritize verifiable cited answers over exploratory graph plots.

### B. Tier 2: FastAPI Gateway, Input Validation and Response Redaction

The backend API (backend/api/routes.py) exposes four endpoints on port 8000: GET /health, POST /ingest, GET /documents/{document_id}/stats, and POST /query. Every document identifier is checked against the strict regular expression `^[A-Za-z0-9][A-Za-z0-9_-]*$` (length 1 to 128) to block path-traversal strings such as ../secrets with HTTP 422. File uploads must carry a .pdf suffix and pass a streaming byte-cap check that reads one byte past settings.max_upload_size_mb before rejecting oversized files with HTTP 413 without buffering unbounded payloads.

Before returning a POST /query response, the helper _public_query_result() strips raw text and evidence fields from the vector_results, graph_results, and fused_results arrays, keeping only ranking metadata and bounded previews capped at 240 characters. This prevents accidental leakage of full client document text into browser network logs or downstream monitoring tools.

### C. Tier 3: Audit Export Normalization and Page-Aware PDF Ingestion

Client audit folders rarely consist solely of digital PDFs; accounting ledgers arrive as Tally XML Day Books, Excel workbooks (.xlsx), or bank CSV statements. Rather than complicating the core ingestion API with fragile spreadsheet parsers, DocuGraph AI introduces an offline CLI preprocessor (backend/tools/prepare_audit_file.py) built exclusively on the Python standard library and PyMuPDF (fitz), with zero external network calls (Fig. 2).

The tool enforces a 50 MB input limit (MAX_INPUT_BYTES) and a 20,000-row ceiling (MAX_ROWS) to guard against malformed or ZIP-bomb archives. For Tally XML exports, read_tally_xml() parses VOUCHER nodes, converts YYYYMMDD dates into DD-MM-YYYY format, identifies Debit/Credit polarity from signed ledger amounts, and formats currency values with Indian digit grouping (for example, 2,10,000.00). For XLSX files, read_xlsx() resolves workbook sheets and sharedStrings.xml directly from the ZIP archive. Every non-empty row becomes a self-describing text line ('Row N. Header1: Value1; Header2: Value2.') rendered onto A4 page-numbered PDF pages (595 x 842 pt, 50 pt margin, 8.5 pt font, 118-character wrap). Those prepared PDFs then flow through the exact same POST /ingest endpoint as native invoices and contracts.

> **Fig. 2.** End-to-end ingestion, offline accounting export preparation (Tally XML, XLSX, CSV to page-numbered PDF), PyMuPDF page-aware chunking, ordered entity-relation extraction, and parallel dual-store indexing into Neo4j and Qdrant.

### D. Tier 4: Hybrid Query Processing, Safe Cypher Translation and Path Rethinking

When POST /query receives a validated request, HybridQueryService (backend/services/query.py) embeds the question into a 384-dimensional vector and initiates vector search in Qdrant and bounded graph search in Neo4j (Fig. 3). Crucially, DocuGraph AI never asks an LLM to write raw Cypher queries. Instead, SafeCypherTranslator extracts quoted phrases and non-stop-word tokens (capped at 12 candidate entity terms) and binds them as parameters to one fixed, parameterized relationship query template (fixed_parameterized_relationship_search), clamping limit to [1, 50] and max_hops to [1, 3] (API default: 2 hops).

If document_id is supplied, Qdrant filters payloads directly by document_id, and the query service filters graph rows so every referenced chunk_id carries the matching {document_id}_chunk_ prefix. Candidate vector hits and graph paths then pass to rethink_and_rank(), which scores each verbalized path, filters paths below threshold tau = 0.35, promotes provenance-linked chunks via max(vector_score, best_path_score), and truncates to top_k. Any chunk promoted solely by the graph lacks text in memory; the service hydrates those missing chunks in a single batch call to neo4j.get_chunks() and drops any unresolved or page-less record so uncitable fragments never reach synthesis.

Evidence-grounded synthesis marks retrieved passages as untrusted data to resist prompt injection embedded inside uploaded PDFs. Provider execution follows an ordered cascade: Groq, then Gemini, then a deterministic local fallback. Finally, the citation resolver validates every [chunk_id] emitted in the answer against the exact chunk IDs returned by the current query, removing fabricated or stale markers before attaching document IDs, page numbers, and bounded excerpts.

> **Fig. 3.** Hybrid query processing sequence showing request validation, parallel Qdrant vector search and parameterized Neo4j graph traversal, path rethinking, graph-only chunk hydration, ordered synthesis fallback, and current-query citation allowlisting.

### E. Tier 5: Dual-Store Persistence and Provenance Graph Schema

DocuGraph AI separates semantic similarity search from structural relationship traversal by running Qdrant and Neo4j side by side inside Docker Compose (Fig. 4). Qdrant stores 384-dimensional cosine-indexed embeddings for each text chunk together with its chunk_id, document_id, primary page_number, spanning page_numbers list, text, and extraction confidence. Neo4j stores three primary node types: (:Document), (:Chunk), and (:Entity), linked by (:Document)-[:HAS_CHUNK]->(:Chunk), (:Entity)-[:MENTIONED_IN]->(:Chunk), and typed (:Entity)-[r:RELATED]->(:Entity) edges carrying predicate, confidence, evidence snippet, chunk_ids, and pages.

Both stores share the immutable composite key {document_id}_chunk_N. During indexing, relationship endpoints are linked strictly within the same document_id; ambiguous or untyped entity mentions are skipped instead of guessed across unrelated records. During querying, this shared key enables deterministic cross-store score fusion, batch hydration of graph-only evidence, and single-document isolation without maintaining a separate mapping database.

> **Fig. 4.** Dual-store logical data and provenance schema across Qdrant (384-dimensional chunk vector collection) and Neo4j (Document, Chunk, Entity nodes and provenance-tagged relationships joined by immutable chunk_id keys).

## VI. ALGORITHMIC DESIGN AND MATHEMATICAL FORMULATION

### A. Page-Aware Chunking and Document-Scoped Extraction

Let a text-bearing PDF D consist of ordered pages P = {p_1, p_2, ..., p_M}. PyMuPDF extracts text page by page in memory without writing the raw uploaded PDF to permanent disk storage. The chunker partitions the token stream into overlapping windows of 300 to 500 tokens with a 50-token stride, recording both the starting page number and the full list of pages spanned by each chunk c_k. Every chunk receives the deterministic identifier id(c_k) = document_id || '_chunk_' || k.

For each chunk, the extraction pipeline queries Groq, falling back to Gemini and then a local heuristic extractor if remote providers are unavailable. A payload parser normalizes entity names, removes duplicate entities and relations, clamps every confidence score c_e into [0, 1], and discards relationships whose endpoints cannot be matched unambiguously inside the same document (Algorithm 1).

```text
Algorithm 1: Page-Aware Ingestion & Clamped Extraction
Input: PDF bytes B, document_id d, max_bytes M. Output: IngestSummary.
1: Verify regex(d), '.pdf' suffix, PDF signature, and len(B) <= M
2: Parse pages P_1..P_M in memory via PyMuPDF (fitz)
3: Segment into chunks C = {c_1..c_K} (300-500 tok, 50 overlap)
4: For each chunk c_k in C do:
5:   Assign chunk_id <- f'{d}_chunk_{k}'; record page_numbers
6:   (E_k, R_k) <- ExtractCascade(c_k.text)  [Groq->Gemini->Local]
7:   Normalize names; deduplicate; clamp conf in [0, 1]
8:   Skip relations with ambiguous or untyped endpoints in d
9: Compute 384-d vectors V <- Embed(C); upsert (V, meta) to Qdrant
10: Write Document, Chunk, Entity, and provenance edges to Neo4j
11: Return counts (K, |E|, |R|, M), avg_confidence, elapsed_time
```

### B. Safe Parameterized Graph Translation and Bounded Traversal

Given a user question Q, SafeCypherTranslator extracts quoted spans Q_quoted and non-stop-word alphanumeric tokens Q_tok, deduplicates them case-insensitively while preserving order, and retains at most 12 candidate entity terms E_cand. It binds E_cand, optional document_id, row limit L_g = min(max(1, graph_limit), 50), and hop bound H_max = min(max(1, max_hops), 3) into one fixed parameterized Cypher template. Translator confidence is set to 0.90 when explicit quoted phrases are present and 0.75 otherwise. Because Q is never interpolated into Cypher syntax, Cypher injection and unbounded variable-length traversals are structurally blocked.

### C. Hybrid Graph-Vector Path Rethinking and Provenance Promotion

Each candidate graph path pi = (e_0, r_1, e_1, ..., r_h, e_h) of length h <= H_max with edge confidences {c_1, ..., c_h} is verbalized into a text string by concatenating its alternating entity and predicate labels. Let q in R^384 be the normalized question embedding and p(pi) in R^384 be the embedding of the verbalized path. The rethinking stage computes a clipped semantic similarity component and a hop-penalized structural confidence component:

semantic(π, q) = max(0, cos(q, p(π)))    (1)

structural(π) = (∏ cᵢ) / max(1, h)    (2)

The combined path score is the convex linear combination of both components:

score(π) = λ_sem × semantic(π, q) + λ_str × structural(π)    (3)

Current configuration defaults set lambda_sem = 0.6, lambda_str = 0.4, minimum retention threshold tau = 0.35, and maximum retained paths K_max = 10. Paths with score(pi) < tau are discarded; surviving paths are sorted descending and capped at K_max. Every evidence chunk c receives a promoted hybrid score equal to the maximum of its Qdrant cosine score s_vec(c) (0 if retrieved only via graph) and the highest score among retained paths whose provenance set P(c) cites c:

s_final(c) = max(s_vec(c), max_{π ∈ P(c)} score(π))    (4)

Chunks are deduplicated by chunk_id, sorted by s_final(c), and truncated to top_k. If no graph path clears tau or Neo4j is unreachable, Qdrant vector hits pass forward intact. Graph-only chunks lacking text are hydrated in one batch call to Neo4j, and any unresolved record is dropped (Algorithm 2). Fig. 5 illustrates this scoring flow schematically without fabricated numerical outputs.

```text
Algorithm 2: Bounded Hybrid Retrieval & Hydration
Input: query Q, doc_id d, top_k, graph_limit, max_hops. Output: Fused chunks.
1: q <- Embed(Q); V_hits <- QdrantSearch(q, top_k, d)  [catch->[]]
2: plan <- SafeCypherTranslator(Q, d, min(limit,50), min(hops,3))
3: G_hits <- Neo4jSearch(plan)  [catch->[]]
4: If d is set: retain G_hits where all chunk_ids start with d
5: For each path pi in G_hits: compute score(pi) via Eqs. (1)-(3)
6: Keep top K_max=10 paths with score(pi) >= tau (0.35)
7: Compute s_final(c) via Eq. (4); deduplicate & slice to top_k
8: M <- {c.chunk_id : c.text is empty}; if M != empty:
9:   H <- Neo4j.get_chunks(M); drop c if missing text or page
10: If d is set: filter final rows to document_id == d
11: Return vector_results, graph_results, fused_results, query_plan
```

### D. Citation Allowlisting, Coverage and Response Redaction

Let A_cur = {c.chunk_id : c in fused_results} denote the set of hydrated chunk identifiers returned for the current query. During synthesis, the prompt wraps retrieved chunk text as untrusted evidence and instructs the model to cite exact [chunk_id] tokens. Let C_raw be the set of citation identifiers emitted by the synthesis provider (Groq, Gemini, or local deterministic fallback). The citation resolver enforces the allowlist:

C_valid = C_raw ∩ A_cur    (5)

Any marker outside A_cur is stripped from the answer and excluded from the returned citations array. System-reported citation coverage is computed as the fraction of retrieved evidence chunks cited (or claims carrying a valid marker) within the bounded result set:

coverage_sys = |C_valid| / max(1, |A_cur|)    (6)

As documented in the system requirements, coverage_sys and API-level confidence are operational telemetry fields, not substitutes for human-annotated recall or calibrated probabilities. Finally, _public_query_result() strips raw chunk text and evidence strings before returning the JSON payload (Algorithm 3).

```text
Algorithm 3: Allowlisted Synthesis & Redaction
Input: query Q, retrieval R (fused chunks A_cur). Output: QueryResponse.
1: If A_cur is empty: return explicit abstention ('not found')
2: Build evidence-bounded prompt marking chunks as untrusted data
3: For provider p in [Groq, Gemini, DeterministicFallback] do:
4:   Try ans_raw <- p.generate(Q, A_cur); break on success
5: Extract cited IDs C_raw from ans_raw via [chunk_id] regex
6: C_valid <- C_raw intersect A_cur; remove invalid tags from ans
7: Attach (doc_id, pages, excerpt<=240 chars, score) per c in C_valid
8: Compute coverage_sys via Eq. (6) and redact full text in R
9: Return answer, citations, confidence, coverage_sys, provider
```

### E. Self-Describing Row Normalization for Accounting Exports

When spreadsheets are converted naively into plain text, column headers detach from values after the first page break, destroying semantic context for chunking. In prepare_audit_file.py, row_line() binds every non-empty cell to its normalized header on every single row: 'Row {index}. {header_1}: {val_1}; {header_2}: {val_2}.' Each page carries a source banner ('Source: filename / SheetName') and an explicit page footer so any chunk cited later identifies both the PDF page and the exact spreadsheet row or Tally voucher.

> **Fig. 5.** Illustrative schematic of graph-path rethinking and provenance-chunk promotion showing semantic cosine similarity, hop-normalized edge confidence, threshold filtering (tau = 0.35), and max-promotion against Qdrant vector scores. This diagram is symbolic and contains no measured benchmark values.

## VII. WORKING FLOW OF THE SYSTEM

The end-to-end audit evidence workflow operates across six sequential stages designed around how CA firms review client files (Fig. 6). In Stage 1, the audit team anonymizes sensitive identifiers not needed for verification (such as full bank account numbers or personal PANs), converts any Tally XML Day Book, Excel purchase register, or CSV bank extract into page-numbered PDFs via prepare_audit_file.py, and uploads those PDFs alongside digital invoices and contracts through /workspace or scripts/demo_audit.py.

In Stage 2, POST /ingest validates each upload, segments the text into page-aware chunks, runs the extraction cascade (Groq -> Gemini -> local heuristic), and writes embeddings to Qdrant and provenance-linked triplets to Neo4j. In Stage 3, the auditor selects either the full client file or a single document_id scope in /workspace and submits a plain-English vouching question.

In Stage 4, HybridQueryService executes parallel vector retrieval and bounded parameterized graph traversal, applies path rethinking, promotes provenance chunks, and hydrates graph-only hits. In Stage 5, SynthesisService generates an evidence-bounded answer, filters all citation markers against the current-query allowlist, and redacts raw source text from the public arrays. In Stage 6, the workspace renders numbered clickable citations pointing to each document, page, and bounded excerpt; if no hydrated evidence supports the question, the UI states that the record was not found. The human auditor opens the cited pages and records the final audit finding.

## VIII. SYSTEM IMPLEMENTATION, WORKSPACE AND DEMONSTRATION OUTPUTS

Because DocuGraph AI targets practical audit verification without visual dashboards or synthetic KPI graphics, this section documents the implemented API contracts (Table III), operational configuration bounds (Table IV), and a concrete walkthrough on the repository's bundled fictional audit file (data/sample_audit/). All parties, GSTINs, invoices, and rupee amounts in this demonstration file are invented fixtures built strictly for functional smoke testing and must not be read as real client data or accuracy benchmarks.

### A. Fictional Sample Audit Corpus and Planted Discrepancies

The demonstration folder data/sample_audit/ contains five synthetic records for a fictional buyer (Deccan Sample Foods Private Limited, Chakan, Pune) and a fictional vendor (Sharma Traders, Bhosari MIDC, Pune): two purchase invoices (invoice_inv_0418.md and invoice_inv_0431.md), a signed supply agreement (supply_agreement_sharma.md), a bank statement extract (bank_statement_aug_2026.csv), and a Tally Day Book export (tally_daybook_aug_2026.xml). Four deliberate discrepancies are planted across these files to test cross-record evidence discovery:

1. **Short Payment:** Tax invoice INV-0418 bills Rs 2,36,000 (including 9% CGST and 9% SGST), whereas Tally voucher PY-112 and the bank statement record a part payment of only Rs 2,10,000, leaving Rs 26,000 unpaid.
2. **Rate Above Contract:** Clause 4.1 of the supply agreement fixes insulated cold-storage crates at Rs 1,800 per crate exclusive of GST, whereas INV-0418 bills 100 units at Rs 2,000 per crate without a written amendment.
3. **Payment Without Supporting Invoice:** The accounting records show a payment of Rs 42,480 to Om Logistics, with no matching supplier invoice present in the folder, testing abstention and missing-record detection.
4. **Supplier GSTIN Mismatch:** INV-0418 lists Sharma Traders' GSTIN as 27AAKFS4410R1Z8, whereas the supply agreement records 27AAKFS4410R1Z9, testing exact alphanumeric cross-checking.

### B. One-Command Demo Runner and Workspace Behavior

Running scripts/demo_audit.py converts the Markdown fixtures and the CSV/XML accounting exports into page-numbered PDFs, ingests every PDF through the public POST /ingest endpoint without importing internal backend modules, and submits the six questions from data/sample_audit/questions.md to POST /query. Fig. 7 illustrates how cross-record provenance links INV-0418, the supply agreement, and the prepared Tally Day Book PDF into numbered citations inside /workspace.

> **Fig. 6.** Six-stage operational workflow of DocuGraph AI from client file anonymization and Tally/XLSX/CSV preparation through dual indexing, scoped querying, allowlisted synthesis, and human auditor verification.

> **Fig. 7.** Synthetic illustration of cross-record citation provenance across three fictional fixtures in data/sample_audit/ (invoice INV-0418, supply agreement, and prepared Tally Day Book). This figure demonstrates UI and citation mechanics only and is not evaluation evidence.

**TABLE III. IMPLEMENTED BACKEND API ENDPOINTS AND VALIDATION CONTRACTS**

| Endpoint | Method | Input Validation & Guards | Response Contract & Redaction |
| :--- | :--- | :--- | :--- |
| /health | GET | Dependency-aware probe of Neo4j and Qdrant drivers | Returns status ('healthy' or 'degraded'), API version, and per-store connectivity map |
| /ingest | POST | document_id regex (HTTP 422), .pdf check (HTTP 400), streaming size cap (HTTP 413) | IngestResponse: chunks_created, entities, relationships, avg_confidence, pages, elapsed_s |
| /documents/{id}/stats | GET | document_id regex (HTTP 422); handles missing doc (HTTP 404) & Neo4j outage (HTTP 503) | DocumentStatsResponse: entity counts by type, avg confidence, relation counts, quality score |
| /query | POST | QueryRequest bounds on query length, top_k, graph_limit (<=50), max_hops (<=3), doc_id | QueryResponse: answer, allowlisted citations, confidence, coverage, provider; raw chunks stripped |

**TABLE IV. CONFIGURATION DEFAULTS AND OPERATIONAL BOUNDS IN DOCUGRAPH AI**

| Subsystem | Parameter / Constant | Implemented Default / Bound | Operational Role |
| :--- | :--- | :--- | :--- |
| Chunking | Chunk size & overlap | 300-500 tokens, 50-token overlap | Preserves sentence context and page boundaries |
| Embeddings | Dense vector dimension | 384-dimensional float vector | Semantic search in Qdrant & path verbalization |
| Safe Translator | Candidate entity cap | At most 12 entity terms per query | Prevents oversized parameterized Cypher clauses |
| Graph Traversal | max_hops / graph_limit | Default 2 hops (cap 3); cap 50 rows | Prevents exponential graph expansion & timeouts |
| Path Rethinking | lambda_sem / lambda_str | 0.60 semantic / 0.40 structural | Untuned configuration defaults for Eq. (3) |
| Path Rethinking | Threshold tau / K_max | tau = 0.35; max 10 retained paths | Filters weak or noisy paths before chunk fusion |
| Response Redactor | Excerpt preview cap | Max 240 chars; raw text stripped | Minimizes client text exposure in API arrays |
| Export Prep CLI | MAX_INPUT_BYTES / MAX_ROWS | 50 MB file cap; 20,000 row cap | Guards CSV, XLSX, and Tally XML conversion |

## IX. EVALUATION PROTOCOL, VERIFICATION AND BENCHMARK DESIGN

A core integrity principle of this manuscript is separating implemented software verification from unexecuted empirical benchmarks. At the time of writing, DocuGraph AI has a passing automated backend unit-test suite (19 tests across API contracts, hybrid query mechanics, and export preparation), whereas the planned 50-question, 10-document comparative benchmark scheduled for Phase 7 has not yet been executed. Consequently, this section presents (1) the preregistered evaluation protocol required before making comparative accuracy claims, and (2) the verified software test coverage and security audit of the current codebase.

### A. Research Questions and Scope of Evaluation

The planned Phase 7 evaluation is structured around five research questions:

**RQ1 (Retrieval Contribution):** Does hybrid vector-plus-graph retrieval with path rethinking improve evidence recall and ranking quality over vector-only and graph-only baselines on audit questions?

**RQ2 (Provenance Correctness):** How often do returned citations point to a document and page that actually support the associated claim?

**RQ3 (Answer Quality and Abstention):** How do factual correctness, evidence sufficiency, and appropriate abstention on missing-evidence questions differ across retrieval and synthesis variants?

**RQ4 (Operational Cost):** What are ingestion throughput and end-to-end query latency (p50, p95, p99) broken down by embedding, vector search, graph traversal, rethinking, and synthesis under fixed hardware and concurrency?

**RQ5 (Robustness and Scope):** How reliably does document-scoped querying block cross-document leakage, and how does quality vary across document types, question families, and provider modes?

### B. Benchmark Dataset Design and Dual-Annotator Protocol

The planned benchmark requires at least 10 authorized, anonymized audit documents (or clearly separated synthetic equivalents analyzed in their own stratum) and 50 questions spanning five predeclared categories: single-source lookup, cross-record reconciliation, entity-relation lookup, multi-hop relational queries, and insufficient-evidence abstention checks (Fig. 8). Two qualified annotators independently record the gold answer, supporting document/page/chunk span, and whether the evidence suffices; a third reviewer adjudicates disagreements, and inter-annotator agreement (Cohen's kappa) is reported alongside adjudication rates.

Tuning questions used to inspect rethinking weights (lambda_sem, lambda_str, tau) must stay strictly separated from final test questions, with document-level splits to prevent near-duplicate leakage. The fictional four-issue demo corpus in data/sample_audit/ is excluded from general accuracy reporting and retained strictly as a functional smoke test.

### C. Retrieval Baselines, Ablations and Control Variables

All six evaluation arms (Table V) will run on identical indexed databases, chunk boundaries, embedding models, top_k values, hop bounds, prompt templates, and model temperatures. Deterministic synthesis and each remote LLM provider (Groq, Gemini) will be reported separately with exact model identifiers and timestamps. Provider outages, extraction fallback triggers, and failed queries will be logged and included in the study record rather than silently dropped.

### D. Evaluation Metrics and Statistical Practice

Retrieval ranking is measured via Evidence Recall@k, Precision@k, Mean Reciprocal Rank (MRR), and nDCG@k against adjudicated gold chunks. Provenance quality is measured via citation precision (fraction of cited passages that support their attached claim), annotation-based citation recall, and exact document/page localization match. Insufficient-evidence questions are scored with abstention precision, recall, and F1. Paired per-question comparisons with confidence intervals and multiple-comparison adjustments will test whether hybrid retrieval yields statistically reliable gains over vector-only retrieval (Table VI).

> **Fig. 8.** Planned Phase 7 benchmark construction and paired evaluation pipeline covering authorized anonymized intake (proposed minimum: 10 documents, 50 questions), dual-annotator gold labeling, six controlled ablation arms, and paired statistical testing.

**TABLE V. PLANNED RETRIEVAL BASELINES AND ABLATION MATRIX (PHASE 7 PROTOCOL)**

| Evaluation Arm | System Configuration | Primary Hypothesis Tested |
| :--- | :--- | :--- |
| Vector-only | Qdrant dense semantic search; Neo4j graph branch disabled | Baseline semantic chunk retrieval performance |
| Graph-only | Bounded Neo4j traversal + provenance hydration; Qdrant disabled | Standalone relational retrieval & hydration coverage |
| Hybrid without rethinking | Union/deduplication of vector & graph hits using fixed fusion | Isolates value of graph paths before path scoring |
| **Full DocuGraph AI** | Hybrid retrieval + semantic/structural path rethinking + allowlist | Tests complete implemented retrieval & provenance stack |
| No citation allowlisting | Offline-only ablation (never deployed to users) | Quantifies hallucinated or stale citation suppression |
| Synthesis provider variants | Deterministic local fallback vs. Groq vs. Gemini (held separate) | Separates retrieval accuracy from generator capability |

**TABLE VI. PLANNED COMPARATIVE RESULTS RECORDING TEMPLATE (BENCHMARK NOT YET EXECUTED)**

| System Variant | Recall@5 | MRR | Answer Correct. | Citation Prec. | Abstention F1 | p50 / p95 (ms) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Vector-only | TBD | TBD | TBD | TBD | TBD | TBD |
| Graph-only | TBD | TBD | TBD | TBD | TBD | TBD |
| Hybrid, no rethinking | TBD | TBD | TBD | TBD | TBD | TBD |
| **Full DocuGraph AI** | TBD | TBD | TBD | TBD | TBD | TBD |
| No allowlist (offline) | TBD | TBD | TBD | TBD | TBD | TBD |
| Deterministic synthesis | TBD | TBD | TBD | TBD | TBD | TBD |

### E. Implemented Unit Test Verification and Security/Governance Controls

While comparative retrieval metrics await Phase 7 execution, the core engineering invariants of DocuGraph AI are verified by 19 automated pytest specifications organized across three test suites (Table VII). In backend/tests/test_api.py (8 tests), FastAPI TestClient checks verify the /ingest contract, HTTP 422 rejection of path-traversal document IDs, HTTP 413 rejection of oversized PDF uploads, /documents/{id}/stats quality output, /health dependency reporting, /query contract fields, and stripping of raw chunk text in _public_query_result().

In backend/tests/test_query.py (6 tests), unit tests confirm that SafeCypherTranslator emits the fixed parameterized query without Cypher keywords in entity terms, clamps max_hops to three, fuses vector and graph scores, hydrates graph-only hits with Neo4j text and page numbers, drops graph-only hits whose chunks cannot be hydrated, and guarantees that document-scoped queries never leak chunks from other documents. In backend/tests/test_prepare_audit_file.py (5 tests), tests verify CSV self-describing line generation, Tally XML voucher parsing with Indian currency grouping, XLSX shared-string resolution, seamless ingestion of prepared PDFs by parse_pdf(), and rejection of unsupported or empty files. Table VIII summarizes the current security and DPDP Act 2023 readiness posture.

**TABLE VII. IMPLEMENTED AUTOMATED BACKEND TEST COVERAGE (19 PYTEST SPECS)**

| Test Suite | Specs | Verified Engineering Invariants |
| :--- | :--- | :--- |
| test_api.py | 8 | /ingest & /query contracts, path-traversal HTTP 422, oversized HTTP 413, /stats, /health, payload redaction |
| test_query.py | 6 | Fixed Cypher plan, max_hops<=3 cap, hybrid score fusion, chunk hydration, missing-chunk drop, doc_id isolation |
| test_prepare_audit_file.py | 5 | CSV row lines, Tally XML dates/INR grouping, XLSX shared strings, unchanged parse_pdf() intake, invalid-file error |

**TABLE VIII. SECURITY, PRIVACY AND DPDP ACT 2023 READINESS AUDIT**

| Control Area | Status | Current Implementation / Gap |
| :--- | :--- | :--- |
| Query Injection | PASS | Fixed parameterized Cypher; no LLM-generated Cypher |
| Path Traversal & Size | PASS | Regex document_id check (422); streaming MB cap (413) |
| Prompt Injection Guard | PASS | Retrieved text wrapped as untrusted data; citation allowlist |
| Data Minimization | PASS | Raw PDF parsed in memory; public arrays strip full text |
| External LLM Boundary | DISCLOSED | Retrieved passages may leave India on Groq/Gemini; Private plan planned |
| Workspace Auth & Multi-Tenant | PENDING | Planned Phase 7 gate before real client files are hosted |
| DPDP Act 2023 Legal Policies | DRAFTED | Terms, Privacy, and Cookies pages written; formal legal review pending |

## X. DISCUSSION, ADVANTAGES AND LIMITATIONS

DocuGraph AI pairs vector search and graph traversal for distinct tasks: Qdrant retrieves semantically close passages even when phrasing varies, while Neo4j follows explicit entity links and retains provenance back to source chunks. Promoting chunks via Eq. (4) and enforcing current-query allowlisting via Eq. (5) ensures that every citation rendered in /workspace maps to an actual retrieved page. This aligns with Cao et al.'s [9] argument that grounding and traceability must be built into storage and query layers rather than left to prompt wording alone.

At the same time, the present codebase substantiates an architectural and contract-level engineering claim, not an empirical superiority claim. Whether hybrid retrieval outperforms a tuned vector-only baseline on real CA audit files depends on extraction recall, entity disambiguation quality, and graph density, all of which can introduce noise if poorly calibrated. Only executing the Phase 7 benchmark can determine the size and direction of any retrieval gain.

### A. Advantages

- Page-level provenance travels end to end from PyMuPDF ingestion through Qdrant and Neo4j to clickable workspace citations.
- SafeCypherTranslator eliminates raw LLM Cypher execution and bounds traversal to at most three hops and fifty rows.
- Current-query [chunk_id] allowlisting prevents hallucinated or cross-session citation references from reaching auditors.
- Offline accounting export conversion (prepare_audit_file.py) supports Tally XML, XLSX, and CSV without altering the PDF ingestion API.
- Ordered provider fallback (Groq -> Gemini -> deterministic local mode) keeps the system responsive during API outages.

### B. Limitations and Threats to Validity

1. **Unexecuted Benchmark:** Comparative accuracy, citation precision, abstention F1, and latency distributions remain unmeasured until Phase 7 runs.
2. **Synthetic Demo Fixtures:** The four planted issues in data/sample_audit/ are fictional smoke tests and do not reflect real audit error distributions.
3. **Extraction and Confidence Uncertainty:** LLM and heuristic extractors can miss facts or mislink entities; returned confidence values are uncalibrated heuristics.
4. **Untuned Path Heuristic:** The defaults lambda_sem = 0.6, lambda_str = 0.4, and tau = 0.35 are configuration starting points rather than learned weights.
5. **Text-Only Input Scope:** Scanned PDFs without an embedded text layer, Marathi OCR, and native image-based table parsing are not yet implemented.
6. **External Provider Boundary and Auth Gate:** Configured remote LLM providers receive retrieved passages; workspace authentication and production multi-tenancy remain pending before hosting live client records.

**TABLE IX. LOCAL AND PLANNED CLOUD DEPLOYMENT FOOTPRINT**

| Tier | Runtime / Platform | Status & Boundary |
| :--- | :--- | :--- |
| Frontend SPA | React/Vite on Vercel | Built (10 pages); vercel.json rewrites |
| Backend API | FastAPI (Port 8000) | Docker Compose local; India server planned |
| Vector Store | Qdrant container | 384-d cosine index with doc_id filter |
| Graph Store | Neo4j container | Document/Chunk/Entity provenance graph |
| LLM Providers | Groq / Gemini / Local | Optional remote APIs; local offline fallback |

## XI. FUTURE SCOPE

- Execute the preregistered 50-question, 10-document benchmark across all six ablation arms and publish sanitized evaluation scripts.
- Add OCR support for scanned invoices and vouchers, including Marathi and bilingual Indian tax records.
- Implement workspace authentication, role-based access control, and tenant-isolated storage prior to live CA firm hosting.
- Move document_id graph filtering directly into the parameterized Cypher query template once live Neo4j integration tests complete.
- Explore native table-aware and multimodal document parsing [3], [7], [11] so spreadsheet formulas and multi-column layouts stay intact.
- Conduct 30-day pilot deployments with Pune CA firms to measure real vouching hours saved against prior audit seasons.

## XII. CONCLUSION

DocuGraph AI brings together page-aware PDF ingestion, offline normalization for Tally XML, Excel, and CSV accounting exports, dual-store indexing in Qdrant and Neo4j, bounded parameterized graph traversal, path rethinking, graph-only chunk hydration, and current-query citation allowlisting inside a single inspectable architecture. Automated verification confirms 19 unit tests covering API upload guards, Cypher safety bounds, chunk hydration, single-document isolation, payload redaction, and accounting export preparation.

The system is positioned strictly as an evidence-finding assistant for human auditors, not as an autonomous decision-maker. Establishing whether hybrid graph-vector retrieval measurably improves recall, citation accuracy, and audit speed over simpler vector baselines requires completing the controlled 50-question benchmark defined in Section IX. Pairing that empirical evaluation with OCR, workspace authentication, and field trials at CA firms forms the direct path from the current research prototype to production audit assistance.

## ACKNOWLEDGMENT

The authors thank [Guide / Professor Name] and the [Department of Computer Engineering, Institution Name, Pune, India] for academic guidance and technical review during the design and verification of DocuGraph AI.

## REFERENCES

[1] S. Ji, S. Pan, E. Cambria, P. Marttinen, and P. S. Yu, "A Survey on Knowledge Graphs: Representation, Acquisition, and Applications," IEEE Transactions on Neural Networks and Learning Systems, vol. 33, no. 2, pp. 494-514, Feb. 2022, doi: 10.1109/TNNLS.2021.3070843.

[2] G. Kim, D.-H. Lee, and J.-H. Yoo, "A Taxonomy of Knowledge Bases for Retrieval-Augmented Methods in Vision: A Comprehensive Survey," IEEE Access, vol. 14, 2026, doi: 10.1109/ACCESS.2026.3668187.

[3] R. Garimella, H. Y. Yip, R. Venkataramanan, and A. P. Sheth, "Building Multimodal Knowledge Graphs: Automation for Enterprise Integration," IEEE Internet Computing, May/June 2025, pp. 76-84, doi: 10.1109/MIC.2025.3588546.

[4] Y. Chen, S. Li, B. Liu, S. Huo, K. Xu, Z. Zhang, and Y. Xie, "CoTPR: Chain-of-Thought-Enhanced Path Planning and Retrieval for Faithful Knowledge Graph Question Answering," IEEE Internet of Things Journal, vol. 13, no. 18, pp. 41445-41455, Sept. 2026, doi: 10.1109/JIOT.2026.3696013.

[5] A. Ibrahim, F. Al Machot, and K. Kyamakya, "Cyber-Physical GraphRAG: Safe, Real-Time, and Scalable Orchestration of Large-Scale Autonomous Fleets," IEEE Access, vol. 14, 2026, doi: 10.1109/ACCESS.2026.3706610.

[6] B. S. Parihar, T. K. Singh, G. Gonnade, B. K. Dewangan, N. Shelke, and A. Pimpalkar, "A unified multimodal GenAI platform integrating GraphRAG multi-agent systems and custom language models for intelligent document processing and knowledge synthesis," Scientific Reports, vol. 16, Art. no. 16508, 2026, doi: 10.1038/s41598-026-47145-x.

[7] Y. Cai and H. Zu, "Graph-Augmented RAG for Multimodal Document Question Answering," Master's thesis, Dept. of Computer Science, Lund University, report LU-CS-EX: 2026-29, June 2026.

[8] K. Choudhary, T. Kandoi, and S. Patel, "Hybrid GraphRAG for Cross-Lingual Legal Citation Retrieval: A Multi-Signal Fusion Approach for Swiss Legal Information Systems," International Journal of Engineering and Computer Science, vol. 15, no. 4, pp. 28374-28379, Apr. 2026, doi: 10.18535/ijecs/v15i03.5461. (Note: supplied PDF header lists Issue 04 while DOI string encodes v15i03.)

[9] J. Cao, H. Lv, J. Xue, S. Wang, H. Wang, M. Zhao, and W. Wang, "Knowledge representation and storage for large-scale intelligent models: Paradigms, system architectures, and governance toward verifiable knowledge systems," Cybernetics and Intelligence, vol. 1, no. 3, Art. no. 9390020, 2026, doi: 10.26599/CAI.2026.9390020.

[10] I. Alagha, "Multihop Question Answering by Using Sequential Path Expansion With Backtracking," IEEE Access, vol. 10, pp. 76842-76854, 2022, doi: 10.1109/ACCESS.2022.3192858.

[11] R. Rashmi and V. Upadhya, "Multimodal RAG for Unstructured Data: Leveraging Modality-Aware Knowledge Graphs with Hybrid Retrieval," arXiv:2510.14592 [cs.LG], 2025.

[12] H. Zhao, Y. Pan, and F. Yang, "Research on Information Extraction of Technical Documents and Construction of Domain Knowledge Graph," IEEE Access, vol. 8, pp. 168087-168096, 2020, doi: 10.1109/ACCESS.2020.3024070.

[13] S. Pan, L. Luo, Y. Wang, C. Chen, J. Wang, and X. Wu, "Unifying Large Language Models and Knowledge Graphs: A Roadmap," IEEE Transactions on Knowledge and Data Engineering, vol. 36, no. 7, pp. 3580-3599, July 2024, doi: 10.1109/TKDE.2024.3352100.
