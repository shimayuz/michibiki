# Implementation Plan: Healthcare Follow-up Automation System (MICHIBIKI)

**Branch**: `001-pdf-1-120` | **Date**: 2025-09-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-pdf-1-120/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → ✓ Loaded successfully
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → ✓ Detected Project Type: mobile + api (React Native + Cloudflare Workers)
   → ✓ Set Structure Decision: Option 3 (Mobile + API)
3. Evaluate Constitution Check section below
   → ✓ Monorepo structure aligns with simplicity principle
   → ✓ Update Progress Tracking: Initial Constitution Check
4. Execute Phase 0 → research.md
   → ✓ Technical stack decisions documented
5. Execute Phase 1 → contracts, data-model.md, quickstart.md, CLAUDE.md
6. Re-evaluate Constitution Check section
   → Update Progress Tracking: Post-Design Constitution Check
7. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
8. STOP - Ready for /tasks command
```

## Summary
A healthcare follow-up automation system that transforms health checkup results into completed medical appointments. The system uses AI to summarize findings in 120 characters, presents 3-4 nearby available facilities, and handles the entire booking process with one tap. Built as a monorepo with React Native (Expo) for mobile and Cloudflare Workers for the backend, emphasizing speed, reliability, and zero-friction user experience.

## Technical Context
**Language/Version**: TypeScript 5.0+, JavaScript (ES2022)  
**Primary Dependencies**: React Native (Expo), Hono, Cloudflare Workers, Claude API (Sonnet 4)  
**Storage**: PostgreSQL (via Hyperdrive) or D1, Cloudflare R2 for objects  
**Testing**: Vitest, React Native Testing Library, Playwright (E2E)  
**Target Platform**: iOS/Android (React Native), Cloudflare Edge (Workers)
**Project Type**: mobile - Mobile app + API backend  
**Performance Goals**: <200ms API response, instant UI feedback, offline-capable  
**Constraints**: Zero waiting at medical facilities, privacy-first, SMS fallback required  
**Scale/Scope**: 10k+ enterprise users, 100+ medical facilities, 3 reminder cycles

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Simplicity**:
- Projects: 3 (api, mobile, shared)
- Using framework directly? Yes (Hono, React Native - no wrappers)
- Single data model? Yes (shared TypeScript types)
- Avoiding patterns? Yes (direct DB access, no unnecessary abstractions)

**Architecture**:
- EVERY feature as library? Yes (OCR lib, booking lib, reminder lib)
- Libraries listed:
  - `@michibiki/ocr`: Health result text extraction
  - `@michibiki/summarizer`: AI-powered 120-char summaries
  - `@michibiki/facility-finder`: Medical facility search & filter
  - `@michibiki/booking-agent`: Autopilot appointment booking
  - `@michibiki/questionnaire`: Pre-visit form generation
  - `@michibiki/reminder-engine`: Time-based notification system
- CLI per library: Each library exposes CLI for testing/debugging
- Library docs: llms.txt format planned

**Testing (NON-NEGOTIABLE)**:
- RED-GREEN-Refactor cycle enforced? Yes
- Git commits show tests before implementation? Yes
- Order: Contract→Integration→E2E→Unit strictly followed? Yes
- Real dependencies used? Yes (actual Cloudflare services, real DB)
- Integration tests for: API contracts, facility APIs, notification delivery
- FORBIDDEN: Implementation before test, skipping RED phase

**Observability**:
- Structured logging included? Yes (JSON logs)
- Frontend logs → backend? Yes (unified via Workers Analytics)
- Error context sufficient? Yes (user ID, action, timestamp, stack)

**Versioning**:
- Version number assigned? 0.1.0 (MVP)
- BUILD increments on every change? Yes (CI/CD)
- Breaking changes handled? N/A for MVP

## Project Structure

### Documentation (this feature)
```
specs/001-pdf-1-120/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Option 3: Mobile + API (React Native + Cloudflare Workers)
api/
├── src/
│   ├── models/          # Shared data models
│   ├── services/        # Business logic
│   ├── workers/         # Cloudflare Workers endpoints
│   └── lib/             # Reusable libraries
└── tests/
    ├── contract/        # API contract tests
    ├── integration/     # Service integration tests
    └── unit/            # Unit tests

mobile/
├── src/
│   ├── components/      # UI components
│   ├── screens/         # App screens
│   ├── services/        # API clients
│   └── lib/             # Mobile-specific libraries
└── tests/
    ├── component/       # Component tests
    └── e2e/             # End-to-end tests

shared/
├── types/               # TypeScript type definitions
├── schemas/             # JSON schemas
└── constants/           # Shared constants
```

**Structure Decision**: Option 3 (Mobile + API) - Monorepo with shared types

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context**:
   - Cloudflare Workers best practices for healthcare
   - React Native Expo for medical apps
   - HIPAA-compliant edge computing
   - OCR integration patterns

2. **Generate and dispatch research agents**:
   - Medical facility API integration patterns
   - SMS notification reliability in Japan
   - Calendar integration (iCal/.ics) standards
   - QR code generation for medical forms

3. **Consolidate findings** in `research.md`

**Output**: research.md with technical decisions documented

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - HealthCheckupResult: OCR data, indicators, thresholds
   - MedicalFacility: Location, availability, specialization
   - Appointment: Status, facility, datetime, requirements
   - Questionnaire: Pre-filled data, signature, submission status
   - Reminder: Schedule, delivery status, user response
   - WorkplaceNotification: Privacy-safe absence memo

2. **Generate API contracts** from functional requirements:
   - POST /api/checkup/parse - Upload and parse PDF
   - GET /api/facilities/search - Find nearby facilities
   - POST /api/appointments/book - Initiate booking
   - POST /api/questionnaires/generate - Create pre-filled form
   - POST /api/reminders/schedule - Set up notifications
   - POST /api/workplace/notify - Generate absence memo

3. **Generate contract tests** from contracts

4. **Extract test scenarios** from user stories

5. **Update CLAUDE.md** with project context

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, CLAUDE.md

## Vision-first × Verify-always: PDF/Screenshot Capture Implementation

### 1. Claude PDF Support as Primary Extractor
**Input Limits**: 
- 1 request ≤ 32MB, 100 pages (including non-PDF text)
- Standard PDFs only (no password protection)

**Delivery Methods**:
1. URL reference
2. Base64 embedding  
3. Files API file_id (recommended for large/repeated PDFs)

**Processing**: Each page processed as both text AND image → understands tables, charts, visual elements

**Bedrock Note**: When using Converse API, **enable citations** or visual analysis falls back to text-only. For visual understanding: citations ON or use InvokeModel.

**Cost**: ~1,500-3,000 tokens per page (text) + image processing costs

### 2. Two-Stage Pipeline (Vision-first, Verify-always)

```
1. Vision LLM Extraction (Claude PDF/Image)
   → Strict JSON output with source metadata (page number, region ID)
   
2. Parallel OCR (Textract etc.)
   → Independent extraction to same JSON schema
   
3. Reconciliation
   → Critical values (FOBT, Hb, HbA1c, Ferritin) must match exactly
   → Mismatches/low confidence → needs_review flag → confirmation UI
   
4. Decision Support (Rules-first + LLM assist)
   → Example: FOBT positive → colonoscopy, FOBT positive + anemia → "within 14 days"
   → List missing items (e.g., Ferritin)
   
5. Expression Formatting (Summary/If-Then)
   → LLM generates 120-char summary + If-Then suggestions
   → JSON schema validation → fallback to templates on failure
```

### 3. Claude Prompt Template (Extraction)

**System Prompt**:
```
You are a health checkup result extractor. 
Strictly match the JSON schema. Unknown values must be null.
Never infer or guess. Include page numbers and source text fragments when possible.
```

**User Prompt Structure**:
```javascript
// Content 1: Document (place before text for better accuracy)
{ type: "document", source: url|base64|file_id }

// Content 2: Extraction instruction
Extract to this exact JSON schema:
{
  "patient": { 
    "sex": "male|female|null", 
    "birthdate": "YYYY-MM-DD|null" 
  },
  "exams": [{
    "name": "FOBT|CBC|Chemistry|Other",
    "items": [{
      "analyte": "Hemoglobin|Ferritin|FOBT_result|HbA1c|...",
      "value": "string",
      "unit": "g/dL|ng/mL|%|...",
      "flag": "H|L|N|null",
      "ref_range": "string|null",
      "collected_at": "YYYY-MM-DD|null",
      "page": 1,
      "source_hint": "snippet_or_bbox_id"
    }]
  }]
}

Rules:
- Unknown = null
- Numbers as shown in original
- NO inference
- Extract from tables/images
- FOBT positive/negative as FOBT_result
```

### 4. API Design (Minimal)

```yaml
POST /capture/analyze
  Input: PDF/image
  Output: {
    vision_extraction: {...},
    ocr_extraction: {...},
    reconciliation: {
      status: "ok|needs_review",
      differences: [...],
      recommendations: [...]
    }
  }

POST /capture/confirm
  Input: User/facility overrides
  Output: Finalized decision support

GET /capture/sample-schema
  Output: JSON Schema for frontend/backend sharing
```

### 5. Safety-First UX on Failures
- Red highlight only items with discrepancies (values/units/dates)
- If deferred: +48h auto-reminder (Durable Objects alarm)
- Missing data (e.g., Ferritin) → suggest additional tests with 120-char explanation

### 6. Privacy Protection
- Client-side PII masking (name, insurance number) before Vision API
- Audit: Store only extracted values + source snippets (short TTL), never full text

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Contract tests for each API endpoint [P]
- Data model implementation [P]
- **Vision-first extraction pipeline setup**
  - Define extraction schema in `shared/schemas/` (Zod/JSON Schema)
  - Implement POST /capture/analyze with triple output
  - Setup Claude Files API for large PDF handling
  - Create reconciliation service for Vision vs OCR
  - Build needs_review UI component
- AI summarization service with fallback templates
- Facility search implementation
- Booking automation flow
- Questionnaire generation
- Reminder scheduling with Durable Objects
- Mobile app screens and navigation
- Push notification setup
- SMS fallback implementation

**Immediate Implementation Tasks**:
1. Define extraction schema in `packages/schemas` (Zod/JSON Schema)
2. Lock down POST /capture/analyze consensus JSON (Vision/OCR/reconciliation triple)
3. Implement Claude Files API file_id pattern for stable large PDF handling
4. Document Bedrock citation requirement in README for visual understanding

**Ordering Strategy**:
- TDD order: Tests before implementation
- Backend before frontend
- Core flow before edge cases
- Mark [P] for parallel execution

**Estimated Output**: 35-40 numbered, ordered tasks in tasks.md

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*No violations - monorepo approach aligns with simplicity principle*

## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented (none)

---
*Based on Monorepo + TDD principles - Adapted for MICHIBIKI project*