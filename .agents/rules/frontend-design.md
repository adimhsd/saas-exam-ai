---
trigger: always_on
description: Guidance for distinctive, intentional UI/UX design. Always active when designing or modifying frontend components, pages, and layouts.
---

## Frontend Design & UI/UX Guidelines (Always-On Rules)

Follow these principles when creating or refining user interfaces:

### 1. Grounded in Subject Matter & User Persona
- Design specifically for university lecturers (*dosen*) and administrators managing exam assessments.
- Real content throughout: specific terminology, clear metrics, and purposeful layouts.

### 2. Avoid AI Design Clichés & Defaults
- **No generic SaaS kits**: Avoid indiscriminately wrapping everything in identical rounded cards with soft grey shadows, gratuitous gradient washes, and tracked-out all-caps labels.
- **Typography with purpose**: Use clean, intentional typography scales. Avoid single-word colored/bold headline accents.
- **Visual structure as information**: Use borders, badges, dividers, and tables to encode real data hierarchy, not pure decoration.
- **Restraint in motion**: Motion must be purposeful and triggered by user actions (e.g., expanding drawers, modal opens, confirm toasts), not random continuous page-load bounces.

### 3. Purposeful Copywriting & Direct Actions
- Active verbs on buttons: "Simpan Nilai", "Kirim Email", "Buat Ujian Baru" (not vague "Submit").
- Meaningful empty and error states: Guide the user with clear instructions and immediate recovery actions.
- Action consistency: An action named "Kirim" produces a toast "Terkirim".
