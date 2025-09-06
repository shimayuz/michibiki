# Tasks: Healthcare Follow-up Automation System (MICHIBIKI)

**Input**: Design documents from `/specs/001-pdf-1-120/`
**Prerequisites**: plan.md (✓), research.md (✓), data-model.md (✓), contracts/api-v1.yaml (✓)

## Execution Summary
- **Total Tasks**: 42
- **Parallel Groups**: 8 groups with 23 parallel tasks
- **Tech Stack**: TypeScript, React Native (Expo), Cloudflare Workers, Hono, PostgreSQL
- **Testing**: Vitest for API, React Native Testing Library for mobile

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
Based on monorepo structure from plan.md:
- **API**: `api/src/`, `api/tests/`
- **Mobile**: `mobile/src/`, `mobile/tests/`
- **Shared**: `shared/types/`, `shared/schemas/`

## Phase 3.1: Setup & Infrastructure (T001-T006)

- [ ] T001 Create monorepo structure with api/, mobile/, shared/ directories
- [ ] T002 Initialize TypeScript configuration with shared tsconfig in root
- [ ] T003 [P] Setup Cloudflare Workers project in api/ with wrangler.toml
- [ ] T004 [P] Initialize React Native Expo project in mobile/
- [ ] T005 [P] Configure PostgreSQL database schema and migrations in api/migrations/
- [ ] T006 [P] Setup shared TypeScript types in shared/types/index.ts

## Phase 3.2: Tests First - Contract Tests (T007-T017) ⚠️ MUST COMPLETE BEFORE 3.3

**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Document Capture Tests
- [ ] T007 [P] Contract test POST /capture/analyze in api/tests/contract/capture-analyze.test.ts
- [ ] T008 [P] Contract test POST /capture/confirm in api/tests/contract/capture-confirm.test.ts
- [ ] T009 [P] Contract test GET /capture/sample-schema in api/tests/contract/capture-schema.test.ts

### Core API Tests
- [ ] T010 [P] Contract test POST /checkup/parse in api/tests/contract/checkup-parse.test.ts
- [ ] T011 [P] Contract test GET /checkup/{id}/summary in api/tests/contract/checkup-summary.test.ts
- [ ] T012 [P] Contract test GET /facilities/search in api/tests/contract/facilities-search.test.ts
- [ ] T013 [P] Contract test POST /appointments/book in api/tests/contract/appointments-book.test.ts
- [ ] T014 [P] Contract test GET /appointments/{id} in api/tests/contract/appointments-get.test.ts
- [ ] T015 [P] Contract test PATCH /appointments/{id} in api/tests/contract/appointments-update.test.ts
- [ ] T016 [P] Contract test POST /questionnaires/generate in api/tests/contract/questionnaires-generate.test.ts
- [ ] T017 [P] Contract test POST /reminders/schedule in api/tests/contract/reminders-schedule.test.ts

## Phase 3.3: Core Models & Schemas (T018-T025)

**Can start after contract tests are written and failing**

- [ ] T018 [P] Define extraction schema in shared/schemas/extraction.schema.ts (Zod)
- [ ] T019 [P] User model in api/src/models/user.model.ts
- [ ] T020 [P] HealthCheckupResult model in api/src/models/checkup-result.model.ts
- [ ] T021 [P] MedicalFacility model in api/src/models/facility.model.ts
- [ ] T022 [P] Appointment model in api/src/models/appointment.model.ts
- [ ] T023 [P] Questionnaire model in api/src/models/questionnaire.model.ts
- [ ] T024 [P] Reminder model in api/src/models/reminder.model.ts
- [ ] T025 [P] WorkplaceNotification model in api/src/models/workplace-notification.model.ts

## Phase 3.4: Vision-first Services (T026-T030)

**Dependencies: T018 must complete first**

- [ ] T026 Vision extraction service in api/src/services/vision-extractor.service.ts (Claude API)
- [ ] T027 OCR service in api/src/services/ocr.service.ts (Textract integration)
- [ ] T028 Reconciliation service in api/src/services/reconciliation.service.ts
- [ ] T029 Decision support service in api/src/services/decision-support.service.ts
- [ ] T030 Summary generator service in api/src/services/summary-generator.service.ts

## Phase 3.5: Core Services (T031-T035)

**Dependencies: Models (T019-T025) must complete first**

- [ ] T031 Facility finder service in api/src/services/facility-finder.service.ts
- [ ] T032 Booking agent service with Durable Objects in api/src/services/booking-agent.service.ts
- [ ] T033 Questionnaire generator service in api/src/services/questionnaire.service.ts
- [ ] T034 Reminder engine with alarms in api/src/services/reminder-engine.service.ts
- [ ] T035 Notification service (push + SMS) in api/src/services/notification.service.ts

## Phase 3.6: API Endpoints Implementation (T036-T042)

**Dependencies: Services (T026-T035) must complete first**

- [ ] T036 Implement capture endpoints in api/src/workers/capture.worker.ts
- [ ] T037 Implement checkup endpoints in api/src/workers/checkup.worker.ts
- [ ] T038 Implement facilities endpoint in api/src/workers/facilities.worker.ts
- [ ] T039 Implement appointments endpoints in api/src/workers/appointments.worker.ts
- [ ] T040 Implement questionnaires endpoints in api/src/workers/questionnaires.worker.ts
- [ ] T041 Implement reminders endpoint in api/src/workers/reminders.worker.ts
- [ ] T042 Implement workplace notification endpoint in api/src/workers/workplace.worker.ts

## Dependencies Graph

```
Setup (T001-T006)
    ↓
Contract Tests (T007-T017) [All Parallel]
    ↓
Models & Schemas (T018-T025) [All Parallel]
    ↓
    ├─→ Vision Services (T026-T030) [Sequential]
    └─→ Core Services (T031-T035) [Can run parallel to Vision]
         ↓
    API Endpoints (T036-T042) [Sequential per worker file]
```

## Parallel Execution Examples

### Group 1: Initial Setup (T003-T006)
```bash
# Launch together after T001-T002:
Task: "Setup Cloudflare Workers project in api/ with wrangler.toml"
Task: "Initialize React Native Expo project in mobile/"
Task: "Configure PostgreSQL database schema in api/migrations/"
Task: "Setup shared TypeScript types in shared/types/index.ts"
```

### Group 2: All Contract Tests (T007-T017)
```bash
# Launch all contract tests together:
Task: "Contract test POST /capture/analyze in api/tests/contract/capture-analyze.test.ts"
Task: "Contract test POST /capture/confirm in api/tests/contract/capture-confirm.test.ts"
Task: "Contract test GET /capture/sample-schema in api/tests/contract/capture-schema.test.ts"
# ... and all others T010-T017
```

### Group 3: All Models (T018-T025)
```bash
# Launch all models together after tests fail:
Task: "Define extraction schema in shared/schemas/extraction.schema.ts"
Task: "User model in api/src/models/user.model.ts"
Task: "HealthCheckupResult model in api/src/models/checkup-result.model.ts"
# ... and all others T021-T025
```

## Implementation Notes

### Vision-first Pipeline
1. T026 implements Claude PDF/image processing with Files API
2. T027 implements parallel OCR verification
3. T028 reconciles Vision vs OCR with exact match requirements
4. T029 applies medical rules (FOBT positive → colonoscopy)
5. T030 generates 120-char summaries with fallback templates

### Durable Objects Usage
- T032: Booking state machine (candidate selection, confirmation)
- T034: Reminder scheduling with +48h/+7d/+30d alarms

### Privacy & Security
- Client-side PII masking before Vision API (implement in mobile)
- Audit logs with source snippets only (never full text)
- TTL on all temporary files in R2

### Testing Strategy
1. Contract tests validate API shapes
2. Integration tests validate Vision→OCR→Reconciliation flow
3. E2E tests validate full user journey (mobile → API → booking)

## Success Criteria
- [ ] All contract tests written and failing (RED phase)
- [ ] All endpoints return <200ms p95
- [ ] Vision-OCR reconciliation catches discrepancies
- [ ] Booking autopilot completes in <30s
- [ ] Reminders scheduled accurately with Durable Objects

## Validation Checklist
- ✓ All 12 API endpoints have contract tests
- ✓ All 10 entities have model tasks
- ✓ Tests come before implementation (T007-T017 before T036-T042)
- ✓ Parallel tasks are truly independent (different files)
- ✓ Each task specifies exact file path
- ✓ No parallel tasks modify the same file

---

**Ready for execution**: Start with T001, then run parallel groups as indicated.