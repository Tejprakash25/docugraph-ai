# DocuGraph AI Research Manuscript — Draft and Authoring Brief

> **Purpose:** A source-grounded starting manuscript and an explicit production brief for Claude to turn into a properly formatted, submission-ready research paper. This file is not itself a validated research paper. Replace every bracketed item, run the evaluation protocol, verify the source bibliography against publisher records, and obtain human review before submission.
>
> **Research-integrity rule:** Do not invent results, citations, author affiliations, ethics approval, datasets, or implementation capabilities. The repository currently documents a working system and a fictional demo corpus, but its planned 50-question benchmark, live end-to-end evaluation, latency/concurrency evaluation, and production validation are not reported as completed. Treat all numeric performance outcomes as **not yet measured** unless new reproducible experiments establish them.

## Working title

**DocuGraph AI: Provenance-Preserving Hybrid Graph and Vector Retrieval for Auditable Document Question Answering**

Alternative, if evaluation is completed: **Evaluating Provenance-Preserving Hybrid Graph–Vector Retrieval for Audit-Evidence Question Answering**

## Author and venue fields

- Authors: [Insert the actual contributors who meet the chosen venue's authorship criteria]
- Affiliations: [Verify and insert]
- Corresponding author: [Insert]
- Target venue and format: [Select before formatting; do not assume IEEE]
- Artifact/repository availability: [Insert public artifact URL only if intentionally published and reviewed]
- Funding, conflicts, ethics/data statement: [Complete truthfully]

## Abstract (draft; not a results abstract)

Financial audit work requires locating and reconciling evidence distributed across heterogeneous records while retaining a traceable link from each conclusion to its source. Conventional vector retrieval supports semantic matching but does not directly represent explicit entity relationships; graph traversal represents relationships but may retrieve irrelevant paths or evidence that is difficult to map back to the source document. This paper presents DocuGraph AI, a document-question-answering system that combines page-aware PDF chunking, confidence-scored entity and relationship extraction, vector indexing, provenance-linked graph storage, bounded hybrid retrieval, graph-path re-ranking, and citation-validated answer synthesis. The implementation uses FastAPI, PyMuPDF, Qdrant, Neo4j, and optional Groq and Gemini providers with deterministic fallbacks. Its query pipeline retrieves vector and graph candidates, scores graph paths using query–path embedding similarity and edge confidence, promotes provenance chunks, hydrates graph-only hits, and permits answer citations only for identifiers returned by the current retrieval operation. The repository also includes a preparation step that converts Tally XML, XLSX, and CSV audit exports into page-numbered PDFs, plus a fictional demonstration audit file. We describe the system and propose a reproducible evaluation comparing vector-only, graph-only, and hybrid retrieval on retrieval quality, answer factuality, citation correctness, document/page localization, abstention, and latency. Those comparative results have not yet been established in the project documentation and are therefore reported here as an evaluation plan rather than findings. The system is intended to locate and present evidence, not to make audit judgments.

**Keywords:** retrieval-augmented generation; knowledge graphs; document question answering; provenance; audit evidence; citation validation; hybrid retrieval.

## 1. Introduction

Audit teams routinely inspect evidence spread across invoices, bank statements, agreements, and accounting exports. Answering a question such as whether a payment matches an agreed rate may require locating facts in multiple records, comparing their values, and preserving enough provenance for a human reviewer to verify the result. Keyword search can miss semantically phrased evidence, while a generated answer without reliable source localization is difficult to audit.

Retrieval-augmented generation (RAG) addresses part of this problem by supplying external evidence to a language model at answer time. Dense vector retrieval can identify semantically related passages, while a knowledge graph can represent entities and relations that support structured and multi-hop retrieval. Prior work surveys knowledge-graph representation and acquisition [1], the integration of large language models and knowledge graphs [13], graph-augmented document QA [7], and hybrid or multimodal retrieval architectures [11]. Work on path planning and graph QA further motivates explicit handling of relation paths rather than treating all retrieved text as an undifferentiated context [4], [10].

The engineering challenge is not only to retrieve a plausible answer. The system must preserve document and page provenance, constrain graph search, avoid treating document text as instructions, and prevent unsupported citation identifiers from being returned. A production-oriented design must also make failures and limitations visible: a confidence score is not a calibrated probability unless calibrated empirically, and a cited answer is not necessarily factually correct merely because its citation exists.

This paper describes DocuGraph AI, an implemented document-intelligence system for evidence discovery. It accepts text-bearing PDFs through an API; extracts page-aware chunks; extracts entities and relationships; stores embeddings in Qdrant and graph facts with provenance in Neo4j; retrieves candidates through both stores; scores graph paths and their source chunks; and synthesizes a bounded answer with citation allowlisting. For audit exports that are not PDFs, a separate preparation utility transforms Tally XML, XLSX, and CSV data into page-numbered PDFs before normal ingestion. The system returns source citations and is positioned as an evidence-finding assistant, not as an autonomous auditor.

The paper makes the following **implementation contributions**, which should not be misrepresented as measured research findings:

1. A concrete hybrid retrieval pipeline joining semantic chunk search with document-scoped, parameterized graph search and provenance-based chunk ranking.
2. A citation-validation path that resolves answer citations against evidence returned during the current query and bounds the source material exposed in normal API responses.
3. A practical ingestion route for supported audit exports that converts rows into self-describing, page-numbered PDFs without changing the PDF ingestion contract.
4. A reproducible evaluation plan designed to test whether these mechanisms improve retrieval and citation quality over vector-only and graph-only baselines.

The remainder of the paper describes relevant literature, system design, implementation, evaluation requirements, limitations, and future work. If evaluation remains incomplete at submission time, the paper should be positioned as a system description or work-in-progress contribution consistent with the venue, not as a validated performance paper.

## 2. Related work

### 2.1 Knowledge graphs and language models

Knowledge graphs encode entities and typed relations as explicit, structured facts. Ji et al. survey representation learning, knowledge acquisition and completion, temporal knowledge graphs, and applications [1]. Pan et al. organize LLM–KG integration into KG-enhanced LLMs, LLM-augmented KGs, and synergized LLM/KG systems [13]. DocuGraph AI follows a retrieval-time integration pattern: an LLM can help extract facts and synthesize answers, while the graph and vector index remain external stores used at query time. The system does not implement the more extensive bidirectional model/graph integration described in the roadmap.

Zhao et al. demonstrate domain-specific information extraction and Neo4j storage for technical documents [12]. Garimella et al. discuss automated enterprise multimodal knowledge-graph construction with modular refinement and human feedback [3]. These works motivate explicit, domain-oriented structures, but DocuGraph AI's current ingestion extracts text from PDFs and does not implement a general multimodal KG or a human-in-the-loop graph-curation workflow.

### 2.2 Hybrid and graph-augmented retrieval

Graph-augmented retrieval has been explored for document QA and multimodal material [7], [11]. Sequential path expansion with backtracking [10] and CoTPR [4] address graph path selection for multi-hop questions using their respective learned or reasoning-oriented techniques. The current DocuGraph AI implementation instead uses bounded graph traversal and a lightweight path-ranking step. Its path score combines cosine similarity between the query embedding and a verbalized path embedding with a structural score derived from edge confidences, then transfers the strongest retained path score to its provenance chunks. This should be described as an implementation-specific re-ranking heuristic, not as a reproduction of CoTPR or any other paper's algorithm.

The vision-focused taxonomy by Kim et al. classifies knowledge bases and retrieval methods across visual tasks and observes the convergence of many systems on dense encoders and vector databases, while identifying underuse of KB-specific structure [2]. That survey concerns vision retrieval; it is useful architectural context but is not direct evidence that DocuGraph AI handles visual or scanned documents.

Choudhary et al. describe a cross-lingual legal citation retrieval pipeline combining lexical, dense, graph, and reranking signals [8]. Parihar et al. present a multi-agent GraphRAG platform for document processing [6]. Rashmi and Upadhya describe modality-aware hybrid retrieval [11]. These are adjacent design points, not directly comparable baselines: they use different domains, data, tasks, and evaluation setups. Do not compare their reported metric values numerically with DocuGraph AI results.

### 2.3 Provenance, governance, and trustworthiness

Cao et al. frame knowledge integration as a governance problem and distinguish representation, grounding, justification, and authority/state [9]. Their discussion of functional collapse—where facts, rules, evidence, and authority flatten into generic retrieval context—supports treating provenance and evidence status as first-class system concerns. The current implementation preserves chunk identifiers, document identifiers, pages, relationship provenance, and citation allowlisting, but it does not implement a complete governance framework, authorization model, or formal proof system.

Ibrahim et al. propose Cyber-Physical GraphRAG with temporal freshness and safety filtering for autonomous fleets [5]. Its safety-critical real-time setting differs substantially from static document QA; it should be cited only as an example of domain-specific graph retrieval constraints, not as evidence for DocuGraph AI's latency or safety.

## 3. System design

### 3.1 Design goals and boundaries

The design goals are: (i) retrieve text and graph evidence relevant to a natural-language question; (ii) preserve chunk, page, and document provenance; (iii) bound retrieval and API output; (iv) make generation conditional on retrieved evidence; and (v) degrade to deterministic local behavior when optional LLM providers are unavailable.

The system boundary is intentionally narrow. The ingestion service accepts PDFs with extractable text; scanned-PDF OCR, Marathi OCR, autonomous audit judgments, cross-document identity resolution beyond implemented scope, user authentication, and production-grade multi-tenant isolation are not claims of this paper. A separate preparation utility supports Tally XML, XLSX, and CSV exports by converting them to page-numbered PDFs. This preparation utility is not a native table-aware or multimodal retriever.

### 3.2 Ingestion and extraction

At `POST /ingest`, the API validates the document identifier, file type, PDF signature, and upload size. PyMuPDF extracts text per page. The chunker creates stable identifiers and stores the page number or page set associated with each chunk. The original PDF is parsed in memory and is not persisted as an uploaded original by the ingestion flow described in the project requirements.

For each chunk, an extraction provider returns entities and relations with confidence values. Provider order is Groq, then Gemini, then a deterministic local heuristic fallback. The payload parser normalizes names, removes duplicate entities/relations, and clamps confidence values into [0, 1]. Indexing writes embeddings and chunk metadata to Qdrant and graph entities, relationships, and provenance to Neo4j. Entity linking for relationships is document-scoped; ambiguous or untyped endpoint matches are skipped instead of guessed. The confidence values are model- or heuristic-reported scores and are not established as calibrated probabilities.

The export preparation utility processes Tally XML, XLSX, and CSV inputs within explicit byte and row limits, renders each row into a self-describing line, and emits page-numbered PDFs for the existing ingestion API. This normalization makes rows retrievable through the same path, but may lose spreadsheet semantics such as formulas, cell formatting, hidden content, or richer table structure; this is an evaluation and usability consideration.

### 3.3 Hybrid query processing

At `POST /query`, the API validates query length and bounds `top_k`, graph candidate limit, and maximum graph hops. The query embedding is used for Qdrant vector search. A deterministic translator extracts bounded candidate entity terms and passes them as parameters to a fixed Neo4j query template; user query text is not executed as Cypher. Graph search supports at most three hops (default two in the API contract).

The rethinking/re-ranking step verbalizes each returned path as an alternating sequence of entity and predicate labels. Let query embedding be **q**, path embedding be **p**, edge confidences be `c_i`, and number of hops be `h`. The implementation computes:

`semantic(path, q) = max(0, cosine(q, p))`

`structural(path) = product(c_i) / max(1, h)`

`score(path) = λ_semantic × semantic + λ_structural × structural`

Paths below the configured threshold are filtered; remaining paths are ranked and capped. Each evidence chunk receives the maximum of its vector score and the best retained path score whose provenance contains that chunk. Chunk IDs are deduplicated and results are limited to the requested top-k. If no graph path remains, vector hits are retained. Graph-only chunk hits are hydrated from Neo4j with text and page metadata; unresolved or empty evidence is dropped. When a document ID is supplied, final results must remain within that document.

Default values recorded in the SRS are λ_semantic = 0.6, λ_structural = 0.4, path threshold = 0.35, and maximum retained paths = 10. These are configuration defaults, not empirically optimized values. The SRS explicitly notes that embedding-based semantic path scoring is a shortcut relative to more elaborate reasoning-path methods and should be benchmarked before claims about its efficacy.

### 3.4 Evidence-grounded synthesis and response controls

The synthesis stage presents retrieved evidence as untrusted data, instructs the provider to answer only from the evidence, and requests citations using exact chunk IDs. The provider order is Groq, Gemini, then deterministic fallback. A citation resolver allows only IDs present in the current retrieval result set, resolves page/document metadata and bounded excerpts, and removes unknown citation markers. Confidence, citation coverage, and provider metadata are returned as API fields. These fields are system-produced indicators; their relationship to human judgments must be measured before interpreting them as accuracy or calibrated confidence.

Normal query responses expose concise answers and bounded citation excerpts rather than full source chunks in the public result arrays. This is a useful data-minimization control but does not replace authentication, access control, encryption, retention management, or a formal privacy review. Provider prompts may transmit retrieved text to configured external providers; deployment and study data handling must state this clearly and use only data the researchers are authorized to process.

### 3.5 Implementation stack

The repository implements a Python FastAPI backend, PyMuPDF PDF parsing, Qdrant vector storage, Neo4j graph storage, and optional Groq/Gemini LLM providers with deterministic fallbacks. Docker Compose describes the local service topology. The React/Vite frontend presents a workspace for PDF upload, question submission, answers, citations, excerpts, and service status. The frontend is a user interface to the API; the primary technical contribution described here is the backend retrieval and provenance path.

## 4. Evaluation protocol (required before performance claims)

This section is a **protocol**, not a report of completed experiments. The project plan calls for a 50-question benchmark across 10 documents with vector-only and graph-only baselines. The current documented status does not establish that benchmark as completed. Update this section only after creating the dataset, running the system, retaining outputs/configuration, and calculating metrics reproducibly.

### 4.1 Research questions

- **RQ1 — Retrieval contribution:** Does hybrid vector-plus-graph retrieval improve evidence recall and ranking quality over vector-only and graph-only retrieval on audit-evidence questions?
- **RQ2 — Provenance correctness:** How often do returned citations identify a source document and page that actually support the associated claim?
- **RQ3 — Answer quality and abstention:** How do factual correctness, evidence sufficiency, and appropriate abstention differ across retrieval variants and synthesis modes?
- **RQ4 — Operational cost:** What are ingestion time, query latency, and resource use under specified document sizes and concurrency?
- **RQ5 — Robustness and scope:** How often does document-scoped querying exclude other documents, and how does performance vary by document type, question type, and extraction-provider mode?

### 4.2 Dataset and annotation

Construct a benchmark from authorized, anonymized audit documents, or clearly label and separately analyze synthetic documents. The repository's sample audit corpus is fictional and contains four planted issues; it is useful for a smoke test but is too small and deliberately constructed to support general accuracy claims. Do not report it as real audit data.

Recommended minimum design: 10 documents and 50 questions, with question families declared before evaluation (single-source lookup, cross-document or cross-record reconciliation, entity-relation lookup, multi-hop question, and insufficient-evidence question). Two qualified annotators should independently record the gold answer, supporting document/page/chunk span, whether the evidence is sufficient, and acceptable abstention behavior; adjudicate disagreements and report agreement and adjudication procedure. If qualified auditors are unavailable, state that limitation and avoid claiming expert validation.

Keep train/tuning questions separate from test questions. Do not tune the rethinking weights or threshold on the final test set. Preserve document-level splits where feasible to avoid near-duplicate leakage. Publish only data that can legally and ethically be shared; otherwise publish question templates, annotations with sensitive text removed, and a reproducible evaluation harness where permitted.

### 4.3 Baselines and ablations

Run the same question set and answer-generation configuration for:

1. **Vector-only:** Qdrant semantic retrieval, no graph evidence.
2. **Graph-only:** bounded Neo4j retrieval and provenance hydration, no vector candidates.
3. **Hybrid without rethinking:** union/deduplication of vector and graph candidates using a predeclared simple fusion rule.
4. **Full system:** hybrid retrieval with path scoring and provenance-chunk promotion.
5. **Full system without citation validation:** only in a controlled offline experiment, to quantify citation-allowlisting effects; never deploy this unsafe variant.
6. Optional **deterministic synthesis** versus each configured LLM provider, reported separately and with exact model/version and prompt settings.

Control top-k, graph limit/hops, chunking, embedding model/version, model temperature, prompt, provider versions, and database configuration. Report missing providers, extraction fallback use, failed queries, and retries. Do not silently omit failures.

### 4.4 Metrics

Report metrics at question level and aggregate with confidence intervals where appropriate:

- Evidence Recall@k and Precision@k using adjudicated supporting chunks/pages.
- MRR and nDCG@k for ranked supporting evidence.
- Answer correctness judged against a written rubric by blinded annotators; report inter-annotator agreement.
- Citation precision: cited evidence that supports its associated claim / all evaluated citations.
- Citation recall or coverage: gold evidence represented by citations / all required supporting evidence, with the denominator defined explicitly.
- Page/document localization exact match and page-set overlap.
- Abstention precision/recall on insufficient-evidence questions.
- Extraction entity/relation precision, recall, and F1 on an annotated subset; define matching and confidence-threshold policy.
- End-to-end latency (median, p95, p99), split into embedding, vector retrieval, graph retrieval, rethinking, synthesis, and total; report cold/warm state and hardware.
- Ingestion throughput by pages and bytes, and resource use at declared concurrency.

Do not treat the API's `confidence` or `citation_coverage` as a research metric without a separate definition and validation against gold annotations. Distinguish system-reported coverage from annotation-based evidence recall.

### 4.5 Statistical and reproducibility practice

Pre-register or timestamp the benchmark questions, splits, metrics, and analysis before final runs. Report counts, exclusions, missing data, and all tested configurations. Use paired comparisons per question and suitable confidence intervals; justify significance tests and correct for multiple comparisons if testing many variants. Record commit/release identifier, container/image versions, embedding and LLM model IDs, relevant configuration, hardware, seeds where applicable, and database state. Release a sanitized artifact and scripts only after privacy, licensing, and secret review.

### 4.6 Results table templates (leave blank until measured)

| System | Evidence Recall@5 | MRR | Answer correctness | Citation precision | Citation coverage | p50 latency | p95 latency |
|---|---:|---:|---:|---:|---:|---:|---:|
| Vector-only | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** |
| Graph-only | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** |
| Hybrid, no rethinking | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** |
| Full DocuGraph AI | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** | **TBD** |

| Ablation | Evidence Recall@5 | Citation precision | Insufficient-evidence abstention F1 | Notes |
|---|---:|---:|---:|---|
| Full system | **TBD** | **TBD** | **TBD** | **TBD** |
| No graph path rethinking | **TBD** | **TBD** | **TBD** | **TBD** |
| No citation allowlisting | **TBD** | **TBD** | **TBD** | Offline analysis only |
| Deterministic synthesis | **TBD** | **TBD** | **TBD** | **TBD** |

### 4.7 Results narrative template

Replace this paragraph only with measured results: “Across **[N]** questions on **[M]** authorized documents, the full system achieved **[metric and interval]** versus **[baseline]**. The difference was **[statistical estimate and interval]**. Citation precision was **[value]**, and document/page localization was **[value]**. Median/p95 latency was **[values]** under **[hardware, concurrency, and provider configuration]**. Performance was lowest for **[question/document class]**. These results **[do/do not]** support **[narrow claim]**; they do not establish **[out-of-scope generalization]**.”

If the benchmark is not complete, replace the entire Results section with “Evaluation is planned; no comparative performance claims are made in this system description” and retain only a clearly marked protocol.

## 5. Discussion

DocuGraph AI combines two evidence representations with complementary operational roles: vector search selects semantically similar chunks, while graph search explores typed entity relations and carries provenance links back to chunks. The re-ranking layer offers one bounded mechanism to prioritize chunks connected to semantically relevant, higher-confidence paths. Citation allowlisting then constrains answer references to the current retrieval set. The design is consistent with broader arguments that LLMs and explicit knowledge structures can complement one another [13] and that system-level provenance and governance matter for verifiable knowledge [9].

The implementation's strongest claim is architectural and inspectable: the code defines an end-to-end path from PDF pages to indexed evidence and citation-resolved responses. Whether hybrid retrieval improves audit QA over a well-configured vector-only baseline remains an empirical question. A graph may add useful relational evidence, but extraction errors, entity ambiguity, graph sparsity, path-scoring choices, and evidence hydration can also introduce noise or cost. Only controlled comparisons can establish the direction and magnitude of any effect.

The supported input scope is also narrower than “multimodal document understanding.” Text-bearing PDFs are parsed; spreadsheets and accounting exports are normalized into PDFs. Scanned PDFs, image-based table understanding, OCR, and modality-aware graph representations are not implemented according to project documentation. The literature on multimodal KGs and visual RAG [2], [3], [7], [11] motivates future extensions but must not be used to imply present capability.

Finally, a citation is a navigation aid and a provenance assertion, not proof that a claim follows from its cited passage. Human review remains necessary for material audit work. This distinction aligns with the product requirement that DocuGraph AI finds and cites evidence rather than making audit judgments.

## 6. Limitations and threats to validity

1. **No completed comparative benchmark is documented.** Accuracy, citation-quality, latency, throughput, and user-impact claims remain unverified until the protocol is executed.
2. **Synthetic demonstration data.** The planted audit issues are fictional, intentionally discoverable, and not representative of real client files or naturally occurring error distributions.
3. **Extraction uncertainty.** LLM extraction and heuristic fallback can miss, misclassify, or mislink facts. Report provider-specific performance and do not interpret extracted confidence as calibrated probability.
4. **Retrieval heuristic.** The path score uses embedding similarity and edge-confidence aggregation with defaults recorded in configuration. It is not a learned or independently validated ranking model.
5. **Input modality.** Current ingestion depends on extractable PDF text; OCR and direct multimodal parsing are outside the demonstrated system.
6. **Data and provider boundary.** Retrieved passages can be sent to external LLM providers when configured. Real audit data requires authorization, minimization, suitable contracts/settings, access controls, and deployment-specific privacy/security review.
7. **Operational readiness.** Project requirements identify authentication, live end-to-end validation, benchmark, performance testing, and production deployment controls as unfinished work. The paper must reflect the actual state on its submission date.
8. **Domain validity.** A benchmark from one firm, geography, document convention, or audit task may not generalize to other firms, jurisdictions, languages, or engagement types.
9. **Reproducibility and dependency drift.** Record exact dependency, model, container, and infrastructure versions at evaluation time; current defaults alone are insufficient for reproducibility.

## 7. Conclusion

This manuscript describes DocuGraph AI, a provenance-oriented document QA implementation that combines page-aware PDF ingestion, graph and vector indexing, bounded hybrid retrieval, graph-path re-ranking, evidence hydration, and citation-validated synthesis. Its intended use is to help audit teams locate evidence in source records; it is not an autonomous audit decision-maker. The repository also provides a preprocessing route for selected structured exports by converting them into page-numbered PDFs.

The central research question remains open: whether this hybrid architecture improves evidence retrieval, citation quality, or answer utility over simpler baselines on representative audit questions. A controlled benchmark with annotated evidence, vector-only and graph-only baselines, citation-level review, abstention cases, and operational measurements is required before claiming such benefits. Future work should prioritize that evaluation, followed by OCR and table-aware ingestion, access control and deployment hardening, and domain-reviewed evaluation on authorized anonymized data.

## Figure, graph, and flowchart production brief for Claude

Generate publication-ready, editable vector figures (prefer SVG/PDF or source formats such as Mermaid/Graphviz/TikZ; use raster only when needed). Keep a consistent restrained palette, readable labels, accessible contrast, and legible text at single-column print width. Use no decorative AI imagery. Do not draw features absent from this paper. Every figure must be mentioned in text, have a descriptive caption, and be checked against the implementation. If a figure includes numbers, use only measured data and identify the source/configuration.

### Figure 1 — End-to-end architecture (required)

**Purpose:** Explain system components and trust/data boundaries.

**Layout:** Left-to-right data flow. Inputs: text-bearing PDF; Tally XML/XLSX/CSV passes through a clearly separate “row-to-page-numbered-PDF preparation” box. Ingestion: API validation → PyMuPDF page extraction → stable page-aware chunks → entity/relation extraction (Groq → Gemini → heuristic fallback) → parallel indexing into Qdrant (vectors/chunks) and Neo4j (entities/relations/provenance). Query path beneath or as second lane: validated question → embedding/vector retrieval and bounded parameterized graph retrieval in parallel → path rethinking/ranking → provenance chunk union/deduplication → hydrate graph-only chunks → evidence-only synthesis → citation allowlist and response redaction → answer with document/page citations. Show databases, external providers, and user-controlled data crossing the provider boundary distinctly. Add a boundary annotation: source PDFs are processed in memory per documented requirements; verify this against current code/config before publication. Mark OCR, authentication/multi-tenancy, and multimodal extraction as “not implemented / out of scope,” optionally in a small dashed box.

**Claude instruction:** Do not depict an LLM writing or executing Cypher. Draw graph access as a fixed, parameterized Neo4j query template. Do not depict the system as making an audit decision.

### Figure 2 — Query flow / sequence diagram (required)

**Participants:** User/UI, FastAPI API, embedding service, Qdrant, safe query translator, Neo4j, rethinking/ranking, chunk hydration, synthesis provider, citation resolver.

**Steps:** Validate request bounds; embed query; run vector and graph retrieval concurrently; constrain graph traversal to configured hop/row limits and optional document scope; compute path scores; retain top paths; map provenance chunk IDs to scores; deduplicate/rank; hydrate missing graph-only evidence; drop unresolved evidence; generate answer from bounded context; allow only current-retrieval citation IDs; return compact response. Include alternate paths for empty graph results (vector fallback) and provider failure (next provider/deterministic fallback). This diagram should clarify sequence and failure behavior, not restate every architecture box.

### Figure 3 — Rethinking score illustration (required if method is emphasized)

Show a small **schematic, explicitly labeled “illustrative—not measured”** graph path (e.g., entity → relation → entity) with query/path semantic score and edge-confidence product/hop divisor feeding the weighted sum. Then show thresholding, path cap, and provenance-chunk score promotion as `max(vector score, best retained path score)`. Use symbolic variables from Section 3.3; do not invent numerical scores. Add note that weights/threshold are current configuration defaults and are not tuned or validated by the illustration.

### Figure 4 — Benchmark dataset and evaluation flow (required for evaluation paper)

Show document intake/authorization and anonymization → document/question stratification → two independent evidence annotators → adjudication → fixed train/tuning/test split → identical ingestion/configuration across vector-only, graph-only, hybrid, and ablation arms → retrieval, answer, citation, abstention, and latency scoring → paired statistical analysis. Use “N=10 documents, 50 questions” only as a proposed minimum from the project plan until the actual benchmark is built; otherwise use placeholders or omit counts.

### Figure 5 — Results charts (only after real measurements)

Create (a) a grouped dot/bar chart for evidence Recall@k, MRR, citation precision, and answer correctness across baselines; (b) a paired per-question difference plot with confidence intervals; and (c) a latency distribution (box/violin or percentile chart). Plot confidence intervals and sample sizes. Use a separate axis or panel for latency; do not combine unrelated scales. Clearly state whether answer generation/provider mode is held constant. Never chart PRD targets as observed values. Do not make up values to fill the figure.

### Optional Figure 6 — Citation provenance example

Use only the fictional sample audit and label it prominently **“synthetic illustration; not evaluation evidence.”** Show two source records and the supporting page/chunk identifiers for a cross-record comparison. Avoid exposing names, tax IDs, account identifiers, or amounts as if they were real. This is optional and should be omitted if the venue discourages product-demo figures.

### Table/diagram checklist

- An implementation-to-claim table may map each claim to code module, test coverage, and evaluation evidence; Claude should generate it from the current code, not infer unsupported validation.
- A dataset table should distinguish synthetic demo documents from authorized real documents and disclose counts, document types, question categories, and annotation method.
- A configuration table should report actual chunk size/overlap, top-k, graph hop limit, rethinking parameters, embedding model, provider/model, and software versions used in each run.
- Use graph diagrams for the **data model/path**, not a marketing-style “graph neural network”; this system uses graph storage/traversal and does not claim a trained GNN.

## Claude handoff prompt

Use this Markdown file and inspect the current repository before drafting the final paper. Read all 13 PDFs in `referenceResearch/` directly before relying on them; use the source documents for claims, and verify every reference's author/title/venue/year/DOI against the first page and publisher metadata. Treat the draft as a system-description manuscript, not proof of efficacy. Preserve the distinction between implemented functionality, planned evaluation, project targets, and measured results. Do not copy wording from the references. Keep the product scope honest: text-bearing PDFs and supported exports converted to PDF are in scope; OCR/scanned-document/Marathi support, autonomous audit judgment, and production readiness are not current claims. Do not fabricate results or fill TBD cells. If the benchmark has not been run, retain an evaluation protocol and explicitly state that the paper makes no comparative performance claim. Generate the figures described above with editable source, verify them against code, and adapt manuscript structure/citations to the chosen venue only after the venue is supplied. Keep a change log and return a list of unresolved verification items.

## Reference notes and bibliography

The following entries were transcribed from the supplied PDFs. Verify final punctuation, pagination, issue metadata, and DOI resolution against publisher records before submission. Reference [8] has a volume/issue mismatch within the supplied PDF metadata (header says Volume 15, Issue 04; DOI text contains `v15i03`); resolve rather than silently choosing one.

1. S. Ji, S. Pan, E. Cambria, P. Marttinen, and P. S. Yu, “A Survey on Knowledge Graphs: Representation, Acquisition, and Applications,” *IEEE Transactions on Neural Networks and Learning Systems*, vol. 33, no. 2, pp. 494–514, 2022. doi: 10.1109/TNNLS.2021.3070843.
2. G. Kim, D.-H. Lee, and J.-H. Yoo, “A Taxonomy of Knowledge Bases for Retrieval-Augmented Methods in Vision: A Comprehensive Survey,” *IEEE Access*, vol. 14, 2026. doi: 10.1109/ACCESS.2026.3668187.
3. R. Garimella, H. Y. Yip, R. Venkataramanan, and A. P. Sheth, “Building Multimodal Knowledge Graphs: Automation for Enterprise Integration,” *IEEE Internet Computing*, May/June 2025, pp. 76 onward in supplied copy. doi: 10.1109/MIC.2025.3588546.
4. Y. Chen, S. Li, B. Liu, S. Huo, K. Xu, Z. Zhang, and Y. Xie, “CoTPR: Chain-of-Thought-Enhanced Path Planning and Retrieval for Faithful Knowledge Graph Question Answering,” *IEEE Internet of Things Journal*, vol. 13, no. 18, 2026. doi: 10.1109/JIOT.2026.3696013.
5. A. Ibrahim, F. Al Machot, and K. Kyamakya, “Cyber-Physical GraphRAG: Safe, Real-Time, and Scalable Orchestration of Large-Scale Autonomous Fleets,” *IEEE Access*, vol. 14, 2026. doi: 10.1109/ACCESS.2026.3706610.
6. B. S. Parihar, T. K. Singh, G. Gonnade, B. K. Dewangan, N. Shelke, and A. Pimpalkar, “A unified multimodal GenAI platform integrating GraphRAG multi-agent systems and custom language models for intelligent document processing and knowledge synthesis,” *Scientific Reports*, vol. 16, article 16508, 2026. doi: 10.1038/s41598-026-47145-x.
7. Y. Cai and H. Zu, “Graph-Augmented RAG for Multimodal Document Question Answering,” Master's thesis, Department of Computer Science, Lund University, report LU-CS-EX: 2026-29, June 2026. (Supplied thesis PDF; verify repository/permalink.)
8. K. Choudhary, T. Kandoi, and S. Patel, “Hybrid GraphRAG for Cross-Lingual Legal Citation Retrieval: A Multi-Signal Fusion Approach for Swiss Legal Information Systems,” *International Journal of Engineering and Computer Science*, supplied PDF marked vol. 15, issue 04, April 2026, pp. 28374–28379. doi: 10.18535/ijecs/v15i03.5461. **Verify volume/issue discrepancy before use.**
9. J. Cao, H. Lv, J. Xue, S. Wang, H. Wang, M. Zhao, and W. Wang, “Knowledge representation and storage for large-scale intelligent models: Paradigms, system architectures, and governance toward verifiable knowledge systems,” *Cybernetics and Intelligence*, vol. 1, no. 3, article 9390020, 2026. doi: 10.26599/CAI.2026.9390020.
10. I. Alagha, “Multihop Question Answering by Using Sequential Path Expansion With Backtracking,” *IEEE Access*, vol. 10, pp. 76842–76854, 2022. doi: 10.1109/ACCESS.2022.3192858.
11. R. Rashmi and V. Upadhya, “Multimodal RAG for Unstructured Data: Leveraging Modality-Aware Knowledge Graphs with Hybrid Retrieval,” arXiv:2510.14592 [cs.LG], 2025. (Check for a later peer-reviewed version.)
12. H. Zhao, Y. Pan, and F. Yang, “Research on Information Extraction of Technical Documents and Construction of Domain Knowledge Graph,” *IEEE Access*, vol. 8, pp. 168087–168096, 2020. doi: 10.1109/ACCESS.2020.3024070.
13. S. Pan, L. Luo, Y. Wang, C. Chen, J. Wang, and X. Wu, “Unifying Large Language Models and Knowledge Graphs: A Roadmap,” *IEEE Transactions on Knowledge and Data Engineering*, vol. 36, no. 7, pp. 3580–3599, 2024. doi: 10.1109/TKDE.2024.3352100.

## Pre-submission checklist

- [ ] Run and document the 50-question/10-document benchmark or explicitly keep the paper in system-description/protocol form.
- [ ] Verify all 13 references and resolve the [8] metadata discrepancy; check licensing and availability for each source.
- [ ] Confirm author contributions, affiliations, target venue, citation format, word/page limits, and artifact policy.
- [ ] Match each implementation claim to current code and tests; rerun checks if manuscript claims depend on them.
- [ ] Complete privacy, authorization, anonymization, and provider-boundary statements for any evaluated real documents.
- [ ] Recheck authentication/deployment status on submission date; do not call the system production-ready unless those gates are met.
- [ ] Generate figures from implementation/evaluation artifacts; include no synthetic metric values or unmarked fictional examples.
- [ ] Have a domain expert review audit terminology and a research supervisor review novelty, methodology, and venue fit.
