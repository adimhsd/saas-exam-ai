# Graph Report - exam-ai-system  (2026-11-08)

## Corpus Check
- 101 files · ~61,751 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 9, .example 1, .ini 1)

## Summary
- 901 nodes · 1950 edges · 94 communities (41 shown, 53 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 86 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `89e63e25`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Next.js Frontend Dashboard & API Client
- Alembic Migrations, Admin CLI & OAuth Utilities
- routers/mata_kuliah.py
- schemas/mahasiswa.py
- typing
- routers/upload.py
- routers/ujian.py
- Datalab Handwriting OCR Service
- Alembic Schema Versions & Dashboard Stats Router
- SQLAlchemy Database Engine & Core Models
- Celery OCR-Scoring-Email Pipeline Worker
- get_ujian_analytics
- TypeScript Compiler Configuration
- email_service.py
- OpenAI GPT-4.1 Mini Scoring Service
- PWA Web App Manifest & Icons
- routers/upload.py
- routers/hasil.py
- Frontend Runtime NPM Dependencies
- redis
- Frontend Package Metadata & DevDependencies
- Docker Compose Network & Volume Orchestration
- Docker Celery Worker Container Config
- Docker Next.js Dashboard Container Config
- Docker Nginx Reverse Proxy Config
- Docker PostgreSQL Database Container Config
- fastapi-backend
- config.py
- Docker Build Context Definitions
- Frontend Design
- Next.js NPM Build Scripts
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
- Karpathy Guidelines (Always-On Coding Rules)
- Karpathy Guidelines
- Frontend Design & UI/UX Guidelines (Always-On Rules)
- offline.tsx
- schemas/submission.py
- test_pipeline.py
- Admin
- models/__init__.py
- env.py
- routers/auth.py
- logging
- login
- exceptions.py
- Soal

## God Nodes (most connected - your core abstractions)
1. `Admin` - 61 edges
2. `DashboardLayout()` - 31 edges
3. `Mahasiswa` - 24 edges
4. `lucide-react` - 24 edges
5. `react` - 23 edges
6. `get_settings()` - 21 edges
7. `submit_upload_public()` - 20 edges
8. `Submission` - 20 edges
9. `next` - 18 edges
10. `compilerOptions` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Docker Bridge TTL Fix (fix-docker-ttl.service on eth0)` --rationale_for--> `validate_turnstile()`  [INFERRED]
  SERVER_ARCHITECTURE_AND_PORTS.md → backend/utils/validators.py
- `get_ujian_analytics()` --uses--> `HasilPenilaian`  [INFERRED]
  backend/routers/analytics.py → backend/models/hasil_penilaian.py
- `get_token_usage()` --uses--> `TokenUsageLog`  [INFERRED]
  backend/routers/analytics.py → backend/models/token_usage_log.py
- `get_ujian_analytics()` --uses--> `TokenUsageLog`  [INFERRED]
  backend/routers/analytics.py → backend/models/token_usage_log.py
- `create_mahasiswa()` --uses--> `Mahasiswa`  [INFERRED]
  backend/routers/mahasiswa.py → backend/models/mahasiswa.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Asynchronous PDF OCR, GPT-4.1 Mini Scoring, and Resend Email Pipeline** — backend_routers_upload, backend_workers_tasks, backend_services_datalab_service, backend_services_openai_service, backend_services_email_service, backend_services_google_drive_service [EXTRACTED 1.00]

## Communities (94 total, 53 thin omitted)

### Community 0 - "Next.js Frontend Dashboard & API Client"
Cohesion: 0.06
Nodes (73): AnalyticsPage(), PIE_COLORS, HasilPage(), getJawabanBersihFormatted(), HasilDetailPage(), Mahasiswa, MahasiswaPage(), MataKuliah (+65 more)

### Community 1 - "Alembic Migrations, Admin CLI & OAuth Utilities"
Cohesion: 0.06
Nodes (21): _build_folder_path(), _delete_existing_file(), delete_file_from_drive(), _get_drive_service(), _get_or_create_folder(), _sanitize_folder_name(), _set_public_reader_permission(), test_drive_connection() (+13 more)

### Community 2 - "routers/mata_kuliah.py"
Cohesion: 0.18
Nodes (8): MataKuliah, create_mata_kuliah(), list_mata_kuliah(), update_mata_kuliah(), MataKuliahBase, MataKuliahCreate, MataKuliahResponse, MataKuliahUpdate

### Community 3 - "schemas/mahasiswa.py"
Cohesion: 0.07
Nodes (16): create_mahasiswa(), delete_mahasiswa(), export_csv(), get_mahasiswa(), import_csv(), list_kelas(), list_mahasiswa(), list_prodi() (+8 more)

### Community 4 - "typing"
Cohesion: 0.21
Nodes (5): downgrade(), upgrade(), upgrade(), upgrade(), upgrade()

### Community 6 - "routers/upload.py"
Cohesion: 0.08
Nodes (9): general_exception_handler(), get_client_ip(), health_check(), lifespan(), rate_limit_handler(), root(), Backend Python Dependencies (FastAPI, Celery, SQLAlchemy, OpenAI, Resend), Cloudflare Tunnel Ingress (exam.adi-muhamad.my.id -> :80) (+1 more)

### Community 7 - "routers/ujian.py"
Cohesion: 0.20
Nodes (14): generate_upload_token(), create_ujian(), get_ujian(), get_ujian_soal(), save_ujian_soal(), update_ujian(), SoalBase, SoalCreate (+6 more)

### Community 8 - "Datalab Handwriting OCR Service"
Cohesion: 0.20
Nodes (7): _async_sleep(), _extract_confidence(), extract_text_from_pdf(), _parse_fallback_response(), parse_ocr_result(), DataLabParseError, DataLabTimeoutError

### Community 10 - "Alembic Schema Versions & Dashboard Stats Router"
Cohesion: 0.15
Nodes (8): EmailLog, TokenUsageLog, get_dashboard_stats(), get_recent_submissions(), get_service_health(), DashboardStatsResponse, RecentSubmissionResponse, ServiceHealth

### Community 12 - "Celery OCR-Scoring-Email Pipeline Worker"
Cohesion: 0.17
Nodes (8): build_final_result(), _extract_drive_file_id(), _get_db(), _log_job(), _log_token_usage(), process_email_task(), process_ocr_task(), process_scoring_task()

### Community 13 - "get_ujian_analytics"
Cohesion: 0.07
Nodes (18): get_token_usage(), get_ujian_analytics(), get_active_ujian_public(), _get_client_ip(), lookup_mahasiswa_public(), AnalyticsResponse, AnalyticsStatistik, DistribusiNilai (+10 more)

### Community 15 - "TypeScript Compiler Configuration"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+11 more)

### Community 16 - "email_service.py"
Cohesion: 0.15
Nodes (9): _build_email_html(), _format_jawaban_bersih(), generate_final_email_content(), generate_sementara_email_content(), get_email_status(), resend_email(), send_result_email(), send_test_email() (+1 more)

### Community 17 - "OpenAI GPT-4.1 Mini Scoring Service"
Cohesion: 0.17
Nodes (7): cleanup_and_structure_ocr(), _extract_json_from_text(), _get_client(), _sanitize_scoring_result(), score_answers(), validate_scoring_output(), OpenAIParseError

### Community 18 - "PWA Web App Manifest & Icons"
Cohesion: 0.13
Nodes (14): PWA App Icon 192x192, PWA App Icon 512x512, background_color, categories, description, display, icons, lang (+6 more)

### Community 19 - "routers/upload.py"
Cohesion: 0.09
Nodes (12): Mahasiswa, Submission, submit_upload_public(), run(), validate_email_domain(), validate_email_format(), validate_nim_email(), validate_no_duplicate_submission() (+4 more)

### Community 21 - "routers/hasil.py"
Cohesion: 0.09
Nodes (4): HasilPenilaian, calculate_std_dev(), get_current_admin(), verify_token()

### Community 22 - "Frontend Runtime NPM Dependencies"
Cohesion: 0.17
Nodes (12): dependencies, axios@^1.6.8, clsx@^2.1.1, lucide-react@^0.378.0, next@^14.2.3, react@^18.3.1, @types/react@^18.3.3, zod@^3.23.8 (+4 more)

### Community 24 - "redis"
Cohesion: 0.40
Nodes (5): image, mem_limit, networks, restart, redis

### Community 25 - "Frontend Package Metadata & DevDependencies"
Cohesion: 0.24
Nodes (9): description, devDependencies, eslint@^8.57.0, eslint-config-next@^14.2.3, name, private, version, eslint (+1 more)

### Community 26 - "Docker Compose Network & Volume Orchestration"
Cohesion: 0.20
Nodes (9): driver, networks, exam-network, driver, services, driver, volumes, postgres_data (+1 more)

### Community 27 - "Docker Celery Worker Container Config"
Cohesion: 0.22
Nodes (9): command, environment, healthcheck, mem_limit, networks, restart, volumes, disable (+1 more)

### Community 28 - "Docker Next.js Dashboard Container Config"
Cohesion: 0.29
Nodes (7): depends_on, environment, mem_limit, networks, ports, restart, nextjs-dashboard

### Community 29 - "Docker Nginx Reverse Proxy Config"
Cohesion: 0.29
Nodes (7): container_name, depends_on, image, networks, ports, volumes, nginx

### Community 30 - "Docker PostgreSQL Database Container Config"
Cohesion: 0.19
Nodes (13): interval, retries, test, timeout, environment, healthcheck, image, mem_limit (+5 more)

### Community 31 - "fastapi-backend"
Cohesion: 0.17
Nodes (13): depends_on, postgres, redis, depends_on, environment, mem_limit, networks, ports (+5 more)

### Community 33 - "Docker Build Context Definitions"
Cohesion: 0.60
Nodes (5): context, dockerfile, build, build, build

### Community 34 - "Frontend Design"
Cohesion: 0.29
Nodes (6): Design principles, Frontend Design, Ground your designs in the subject matter, More on writing in design, Process: plan, review against the brief, build, critique, Restraint and self-critique

### Community 35 - "Next.js NPM Build Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 64 - "Karpathy Guidelines (Always-On Coding Rules)"
Cohesion: 0.33
Nodes (5): 1. Think Before Coding, 2. Simplicity First, 3. Surgical Changes, 4. Goal-Driven Execution, Karpathy Guidelines (Always-On Coding Rules)

### Community 65 - "Karpathy Guidelines"
Cohesion: 0.33
Nodes (5): 1. Think Before Coding, 2. Simplicity First, 3. Surgical Changes, 4. Goal-Driven Execution, Karpathy Guidelines

### Community 66 - "Frontend Design & UI/UX Guidelines (Always-On Rules)"
Cohesion: 0.40
Nodes (4): 1. Grounded in Subject Matter & User Persona, 2. Avoid AI Design Clichés & Defaults, 3. Purposeful Copywriting & Direct Actions, Frontend Design & UI/UX Guidelines (Always-On Rules)

### Community 67 - "offline.tsx"
Cohesion: 0.60
Nodes (3): OfflinePage(), metadata, Page()

### Community 73 - "schemas/submission.py"
Cohesion: 0.17
Nodes (14): approve_and_score(), confirm_and_send_email(), get_submission(), get_submission_file(), list_submissions(), mark_failed(), retry_ocr(), trigger_resend_email() (+6 more)

### Community 74 - "test_pipeline.py"
Cohesion: 0.25
Nodes (3): evaluate_confidence(), MockSoal, test_ocr()

### Community 75 - "Admin"
Cohesion: 0.14
Nodes (17): Admin, delete_admin_user(), get_me(), list_admin_users(), export_hasil_csv(), export_hasil_excel(), get_hasil_detail(), list_hasil() (+9 more)

### Community 82 - "env.py"
Cohesion: 0.33
Nodes (3): get_url(), run_migrations_offline(), run_migrations_online()

### Community 83 - "routers/auth.py"
Cohesion: 0.15
Nodes (11): create_admin_user(), update_admin_user(), update_me(), AdminInfo, AdminUpdate, AdminUserItem, CreateUserRequest, LoginRequest (+3 more)

### Community 84 - "logging"
Cohesion: 0.22
Nodes (4): get_queue_status(), get_task_status(), push_to_queue(), push_to_queue_safe()

### Community 85 - "login"
Cohesion: 0.14
Nodes (6): login(), refresh_token(), activate_ujian(), create_access_token(), verify_password(), validate_turnstile()

### Community 86 - "exceptions.py"
Cohesion: 0.21
Nodes (5): DataLabRateLimitError, DataLabServerError, GoogleDriveError, SubmissionDuplicateError, UjianNotActiveError

## Knowledge Gaps
- **5 isolated node(s):** `PWA App Icon 192x192`, `PWA App Icon 512x512`, `PWA Offline Fallback Page (offline.html)`, `Backend Python Dependencies (FastAPI, Celery, SQLAlchemy, OpenAI, Resend)`, `Proxmox VM 102 Server Architecture (192.168.1.102)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 400 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AI Exam Assessment System Overview` connect `Next.js Frontend Dashboard & API Client` to `Alembic Migrations, Admin CLI & OAuth Utilities`, `routers/upload.py`?**
  _High betweenness centrality (0.236) - this node is a cross-community bridge._
- **Are the 14 inferred relationships involving `Admin` (e.g. with `get_token_usage()` and `get_ujian_analytics()`) actually correct?**
  _`Admin` has 14 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PWA App Icon 192x192`, `PWA App Icon 512x512`, `PWA Offline Fallback Page (offline.html)` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Next.js Frontend Dashboard & API Client` be split into smaller, more focused modules?**
  _Cohesion score 0.05861386138613861 - nodes in this community are weakly interconnected._
- **Why does `Admin` connect `Admin` to `Alembic Migrations, Admin CLI & OAuth Utilities`, `routers/mata_kuliah.py`, `schemas/mahasiswa.py`, `routers/ujian.py`, `schemas/submission.py`, `Alembic Schema Versions & Dashboard Stats Router`, `SQLAlchemy Database Engine & Core Models`, `get_ujian_analytics`, `models/__init__.py`, `routers/auth.py`, `routers/hasil.py`, `login`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `Mahasiswa` (e.g. with `create_mahasiswa()` and `delete_mahasiswa()`) actually correct?**
  _`Mahasiswa` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `Alembic Migrations, Admin CLI & OAuth Utilities` be split into smaller, more focused modules?**
  _Cohesion score 0.06291591046581972 - nodes in this community are weakly interconnected._