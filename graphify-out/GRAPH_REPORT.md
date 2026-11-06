# Graph Report - exam-ai-system  (2026-11-06)

## Corpus Check
- 99 files · ~51,218 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 8, .example 1, .ini 1)

## Summary
- 827 nodes · 1853 edges · 64 communities (35 shown, 29 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 176 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Next.js Frontend Dashboard & API Client
- Alembic Migrations, Admin CLI & OAuth Utilities
- Mata Kuliah & Admin Profile Endpoints
- Mahasiswa CRUD & CSV Import/Export Router
- Ujian, Mahasiswa & Auth Pydantic Schemas
- Ujian & Soal Management Router
- FastAPI App Entrypoint & Architecture Docs
- Resend Email Service & Hasil Penilaian Model
- Datalab Handwriting OCR Service
- Submission Review & Manual Approval Router
- Alembic Schema Versions & Dashboard Stats Router
- SQLAlchemy Database Engine & Core Models
- Celery OCR-Scoring-Email Pipeline Worker
- Token Usage & Exam Analytics Router
- Student PDF Upload Router & Schemas
- TypeScript Compiler Configuration
- Pydantic App Settings & Pipeline Test
- OpenAI GPT-4.1 Mini Scoring Service
- PWA Web App Manifest & Icons
- Mahasiswa & Submission SQLAlchemy Models
- Hasil Penilaian & Score Override Router
- JWT Authentication & Database Dependencies
- Frontend Runtime NPM Dependencies
- Celery Queue Status & Dispatch Service
- Docker Healthcheck & Redis Service Config
- Frontend Package Metadata & DevDependencies
- Docker Compose Network & Volume Orchestration
- Docker Celery Worker Container Config
- Docker Next.js Dashboard Container Config
- Docker Nginx Reverse Proxy Config
- Docker PostgreSQL Database Container Config
- Docker Service Dependency Conditions
- Docker FastAPI Backend Container Config
- Docker Build Context Definitions
- PWA Offline Fallback Pages
- Next.js NPM Build Scripts
- JobLog Pipeline Event Model
- Next.js Root Layout & Global Styles
- Next.js Framework Configuration
- Service Worker Offline Asset Caching
- Autoprefixer CSS Dependency
- Class Variance Authority UI Dependency
- Date-fns Formatting Dependency
- Hookform Resolvers Validation Dependency
- PapaParse CSV Parser Dependency
- PostCSS Processor Dependency
- React DOM Runtime Dependency
- React Hook Form Dependency
- Recharts Visualization Dependency
- Tailwind Merge Utility Dependency
- TailwindCSS Framework Dependency
- TanStack React Table Dependency
- Node.js TypeScript Definitions
- PapaParse TypeScript Definitions
- React DOM TypeScript Definitions
- TypeScript Compiler Dependency

## God Nodes (most connected - your core abstractions)
1. `Admin` - 56 edges
2. `Submission` - 36 edges
3. `DashboardLayout()` - 29 edges
4. `Mahasiswa` - 26 edges
5. `Ujian` - 24 edges
6. `lucide-react` - 22 edges
7. `react` - 20 edges
8. `submit_upload_public()` - 19 edges
9. `get_settings()` - 18 edges
10. `HasilPenilaian` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Docker Bridge TTL Fix (fix-docker-ttl.service on eth0)` --rationale_for--> `validate_turnstile()`  [INFERRED]
  SERVER_ARCHITECTURE_AND_PORTS.md → backend/utils/validators.py
- `get_token_usage()` --uses--> `Admin`  [INFERRED]
  backend/routers/analytics.py → backend/models/admin.py
- `get_ujian_analytics()` --uses--> `Admin`  [INFERRED]
  backend/routers/analytics.py → backend/models/admin.py
- `get_me()` --uses--> `Admin`  [INFERRED]
  backend/routers/auth.py → backend/models/admin.py
- `login()` --uses--> `Admin`  [INFERRED]
  backend/routers/auth.py → backend/models/admin.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Asynchronous PDF OCR, GPT-4.1 Mini Scoring, and Resend Email Pipeline** — backend_routers_upload, backend_workers_tasks, backend_services_datalab_service, backend_services_openai_service, backend_services_email_service, backend_services_google_drive_service [EXTRACTED 1.00]

## Communities (64 total, 29 thin omitted)

### Community 0 - "Next.js Frontend Dashboard & API Client"
Cohesion: 0.06
Nodes (66): AnalyticsPage(), PIE_COLORS, HasilPage(), getJawabanBersihFormatted(), HasilDetailPage(), Mahasiswa, MahasiswaPage(), MataKuliah (+58 more)

### Community 1 - "Alembic Migrations, Admin CLI & OAuth Utilities"
Cohesion: 0.05
Nodes (25): get_url(), run_migrations_offline(), run_migrations_online(), _build_folder_path(), _delete_existing_file(), delete_file_from_drive(), _get_drive_service(), _get_or_create_folder() (+17 more)

### Community 2 - "Mata Kuliah & Admin Profile Endpoints"
Cohesion: 0.06
Nodes (19): MataKuliah, get_me(), login(), refresh_token(), update_me(), create_mata_kuliah(), list_mata_kuliah(), update_mata_kuliah() (+11 more)

### Community 3 - "Mahasiswa CRUD & CSV Import/Export Router"
Cohesion: 0.07
Nodes (17): export_hasil_csv(), create_mahasiswa(), delete_mahasiswa(), export_csv(), get_mahasiswa(), import_csv(), list_kelas(), list_mahasiswa() (+9 more)

### Community 4 - "Ujian, Mahasiswa & Auth Pydantic Schemas"
Cohesion: 0.08
Nodes (11): Ujian, submit_upload_public(), validate_email_domain(), validate_email_format(), validate_nim_email(), validate_no_duplicate_submission(), validate_pdf_file(), validate_student_in_class() (+3 more)

### Community 5 - "Ujian & Soal Management Router"
Cohesion: 0.15
Nodes (18): Soal, generate_upload_token(), activate_ujian(), create_ujian(), delete_ujian(), get_ujian(), get_ujian_soal(), list_ujian() (+10 more)

### Community 6 - "FastAPI App Entrypoint & Architecture Docs"
Cohesion: 0.08
Nodes (8): general_exception_handler(), health_check(), lifespan(), rate_limit_handler(), root(), Backend Python Dependencies (FastAPI, Celery, SQLAlchemy, OpenAI, Resend), Cloudflare Tunnel Ingress (exam.adi-muhamad.my.id -> :80), Proxmox VM 102 Server Architecture (192.168.1.102)

### Community 7 - "Resend Email Service & Hasil Penilaian Model"
Cohesion: 0.11
Nodes (11): EmailLog, HasilPenilaian, _build_email_html(), _format_jawaban_bersih(), generate_final_email_content(), generate_sementara_email_content(), get_email_status(), resend_email() (+3 more)

### Community 8 - "Datalab Handwriting OCR Service"
Cohesion: 0.13
Nodes (11): _async_sleep(), _extract_confidence(), extract_text_from_pdf(), _parse_fallback_response(), parse_ocr_result(), DataLabParseError, DataLabRateLimitError, DataLabServerError (+3 more)

### Community 9 - "Submission Review & Manual Approval Router"
Cohesion: 0.19
Nodes (15): Admin, approve_and_score(), confirm_and_send_email(), get_submission(), list_submissions(), mark_failed(), reset_submission(), retry_ocr() (+7 more)

### Community 10 - "Alembic Schema Versions & Dashboard Stats Router"
Cohesion: 0.13
Nodes (9): upgrade(), upgrade(), upgrade(), get_dashboard_stats(), get_recent_submissions(), get_service_health(), DashboardStatsResponse, RecentSubmissionResponse (+1 more)

### Community 12 - "Celery OCR-Scoring-Email Pipeline Worker"
Cohesion: 0.14
Nodes (10): evaluate_confidence(), build_final_result(), validate_scoring_output(), _extract_drive_file_id(), _get_db(), _log_job(), _log_token_usage(), process_email_task() (+2 more)

### Community 13 - "Token Usage & Exam Analytics Router"
Cohesion: 0.22
Nodes (12): TokenUsageLog, calculate_std_dev(), get_token_usage(), get_ujian_analytics(), AnalyticsResponse, AnalyticsStatistik, DistribusiNilai, OCRStatusBreakdown (+4 more)

### Community 14 - "Student PDF Upload Router & Schemas"
Cohesion: 0.12
Nodes (5): get_active_ujian_public(), ActiveUjianPublicResponse, SubmitUploadForm, SubmitUploadResponse, UjianInfoResponse

### Community 15 - "TypeScript Compiler Configuration"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 16 - "Pydantic App Settings & Pipeline Test"
Cohesion: 0.13
Nodes (4): get_settings(), Settings, MockSoal, test_ocr()

### Community 17 - "OpenAI GPT-4.1 Mini Scoring Service"
Cohesion: 0.19
Nodes (6): cleanup_and_structure_ocr(), _extract_json_from_text(), _get_client(), _sanitize_scoring_result(), score_answers(), OpenAIParseError

### Community 18 - "PWA Web App Manifest & Icons"
Cohesion: 0.13
Nodes (14): PWA App Icon 192x192, PWA App Icon 512x512, background_color, categories, description, display, icons, lang (+6 more)

### Community 19 - "Mahasiswa & Submission SQLAlchemy Models"
Cohesion: 0.20
Nodes (3): Mahasiswa, Submission, run()

### Community 20 - "Hasil Penilaian & Score Override Router"
Cohesion: 0.33
Nodes (7): get_hasil_detail(), list_hasil(), override_score(), HasilDetailResponse, HasilListResponse, HasilPaginatedResponse, OverrideScoreRequest

### Community 21 - "JWT Authentication & Database Dependencies"
Cohesion: 0.18
Nodes (3): get_db(), get_current_admin(), verify_token()

### Community 22 - "Frontend Runtime NPM Dependencies"
Cohesion: 0.17
Nodes (12): dependencies, axios@^1.6.8, clsx@^2.1.1, lucide-react@^0.378.0, next@^14.2.3, react@^18.3.1, @types/react@^18.3.3, zod@^3.23.8 (+4 more)

### Community 23 - "Celery Queue Status & Dispatch Service"
Cohesion: 0.20
Nodes (4): get_queue_status(), get_task_status(), push_to_queue(), push_to_queue_safe()

### Community 24 - "Docker Healthcheck & Redis Service Config"
Cohesion: 0.24
Nodes (11): interval, retries, test, timeout, healthcheck, healthcheck, image, mem_limit (+3 more)

### Community 25 - "Frontend Package Metadata & DevDependencies"
Cohesion: 0.24
Nodes (9): description, devDependencies, eslint@^8.57.0, eslint-config-next@^14.2.3, name, private, version, eslint (+1 more)

### Community 26 - "Docker Compose Network & Volume Orchestration"
Cohesion: 0.25
Nodes (7): driver, networks, exam-network, driver, services, volumes, postgres_data

### Community 27 - "Docker Celery Worker Container Config"
Cohesion: 0.25
Nodes (8): command, environment, healthcheck, mem_limit, networks, restart, disable, celery-worker

### Community 28 - "Docker Next.js Dashboard Container Config"
Cohesion: 0.29
Nodes (7): depends_on, environment, mem_limit, networks, ports, restart, nextjs-dashboard

### Community 29 - "Docker Nginx Reverse Proxy Config"
Cohesion: 0.29
Nodes (7): container_name, depends_on, image, networks, ports, volumes, nginx

### Community 30 - "Docker PostgreSQL Database Container Config"
Cohesion: 0.29
Nodes (7): environment, image, mem_limit, networks, restart, volumes, postgres

### Community 31 - "Docker Service Dependency Conditions"
Cohesion: 0.40
Nodes (6): depends_on, postgres, redis, depends_on, condition, condition

### Community 32 - "Docker FastAPI Backend Container Config"
Cohesion: 0.33
Nodes (6): environment, mem_limit, networks, ports, restart, fastapi-backend

### Community 33 - "Docker Build Context Definitions"
Cohesion: 0.60
Nodes (5): context, dockerfile, build, build, build

### Community 34 - "PWA Offline Fallback Pages"
Cohesion: 0.60
Nodes (3): OfflinePage(), metadata, Page()

### Community 35 - "Next.js NPM Build Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

## Knowledge Gaps
- **5 isolated node(s):** `Proxmox VM 102 Server Architecture (192.168.1.102)`, `Backend Python Dependencies (FastAPI, Celery, SQLAlchemy, OpenAI, Resend)`, `PWA Offline Fallback Page (offline.html)`, `PWA App Icon 192x192`, `PWA App Icon 512x512`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 350 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AI Exam Assessment System Overview` connect `Next.js Frontend Dashboard & API Client` to `Alembic Migrations, Admin CLI & OAuth Utilities`, `FastAPI App Entrypoint & Architecture Docs`?**
  _High betweenness centrality (0.258) - this node is a cross-community bridge._
- **Are the 38 inferred relationships involving `Admin` (e.g. with `get_token_usage()` and `get_ujian_analytics()`) actually correct?**
  _`Admin` has 38 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Proxmox VM 102 Server Architecture (192.168.1.102)`, `Backend Python Dependencies (FastAPI, Celery, SQLAlchemy, OpenAI, Resend)`, `PWA Offline Fallback Page (offline.html)` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Next.js Frontend Dashboard & API Client` be split into smaller, more focused modules?**
  _Cohesion score 0.062111801242236024 - nodes in this community are weakly interconnected._
- **Why does `Admin` connect `Submission Review & Manual Approval Router` to `Alembic Migrations, Admin CLI & OAuth Utilities`, `Mata Kuliah & Admin Profile Endpoints`, `Mahasiswa CRUD & CSV Import/Export Router`, `Ujian, Mahasiswa & Auth Pydantic Schemas`, `Ujian & Soal Management Router`, `Alembic Schema Versions & Dashboard Stats Router`, `SQLAlchemy Database Engine & Core Models`, `Token Usage & Exam Analytics Router`, `Mahasiswa & Submission SQLAlchemy Models`, `Hasil Penilaian & Score Override Router`, `JWT Authentication & Database Dependencies`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 22 inferred relationships involving `Submission` (e.g. with `get_ujian_analytics()` and `get_dashboard_stats()`) actually correct?**
  _`Submission` has 22 INFERRED edges - model-reasoned connections that need verification._
- **Should `Alembic Migrations, Admin CLI & OAuth Utilities` be split into smaller, more focused modules?**
  _Cohesion score 0.05093167701863354 - nodes in this community are weakly interconnected._