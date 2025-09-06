# MICHIBIKI Project Context for Claude Code

## Project Overview
MICHIBIKI is a healthcare follow-up automation system that transforms health checkup results into completed medical appointments with zero friction. Built with React Native (Expo) and Cloudflare Workers in a monorepo structure.

## Core User Flow
1. User uploads health checkup PDF → OCR extracts data
2. AI generates 120-character Japanese summary of critical findings
3. System shows 3-4 nearby available medical facilities
4. One-tap initiates autopilot booking (AI handles entire process)
5. Pre-filled questionnaire generated → user signs digitally
6. Smart reminders at +48h/+7d/+30d with requirement checks
7. Privacy-safe workplace notifications without medical details

## Tech Stack
- **Mobile**: React Native (Expo), TypeScript
- **Backend**: Cloudflare Workers, Hono framework
- **Database**: PostgreSQL (via Hyperdrive) or D1
- **Storage**: Cloudflare R2 (with TTL for privacy)
- **AI**: Claude Sonnet 4 via AI Gateway (formatting only, no medical decisions)
- **State**: Durable Objects (appointment state machines)
- **Queue**: Cloudflare Queues (async booking, retries)
- **Auth**: Enterprise SSO + SMS OTP fallback

## Project Structure
```
api/                 # Cloudflare Workers backend
├── src/
│   ├── workers/    # API endpoints
│   ├── services/   # Business logic
│   └── lib/        # Reusable libraries
mobile/             # React Native app
├── src/
│   ├── screens/    # App screens
│   └── components/ # UI components
shared/             # Shared TypeScript types
└── types/          # Type definitions
```

## Key Libraries
- `@michibiki/ocr` - Health result text extraction
- `@michibiki/summarizer` - AI-powered summaries
- `@michibiki/facility-finder` - Medical facility search
- `@michibiki/booking-agent` - Autopilot booking
- `@michibiki/questionnaire` - Form generation
- `@michibiki/reminder-engine` - Notification system

## Development Principles
1. **Monorepo** - Single source of truth for types/schemas
2. **TDD** - Tests before implementation (RED-GREEN-Refactor)
3. **Type Safety** - Shared TypeScript types across boundaries
4. **Privacy First** - Minimal data, TTL everything, audit logs
5. **Fallbacks** - Every service has degradation path

## Current Development Focus
- Implementing core booking flow
- OCR integration for PDF parsing
- Facility search with real-time availability
- Durable Objects for reminder scheduling
- QR code generation for zero-wait check-in

## Testing Approach
1. Contract tests (API specifications)
2. Integration tests (real services)
3. E2E tests (critical user paths)
4. Unit tests (complex logic only)

## Performance Targets
- API response: <200ms p95
- Mobile UI: 60fps, instant feedback
- Booking confirmation: <30s
- OCR processing: <10s

## Security & Privacy
- No PII to LLMs (anonymized only)
- All medical data encrypted
- TTL on all temporary files
- Audit logs for compliance
- Workplace notices hide medical details

## Common Commands
```bash
# Development
npm run dev          # Start all services
npm run test        # Run test suite

# API
cd api && npm run deploy    # Deploy Workers
cd api && npm run logs      # View logs

# Mobile
cd mobile && npm start      # Start Expo
cd mobile && npm run ios    # iOS simulator
```

## Environment Variables
Required in `.env.local`:
- `CLOUDFLARE_*` - Workers configuration
- `DATABASE_URL` - PostgreSQL connection
- `CLAUDE_API_KEY` - AI summarization
- `TWILIO_*` - SMS notifications

## Vision-first × Verify-always Approach
**PDF/Screenshot Processing**:
1. **Claude Vision** as primary extractor (≤32MB, 100 pages)
2. **Parallel OCR** for verification (Textract)
3. **Reconciliation** - exact match required for critical values
4. **Decision Support** - rules-first, LLM assists
5. **Safety UX** - needs_review flag for discrepancies

**Key Implementation**:
- Use Claude Files API for large PDFs
- Strict JSON schema for extraction
- Client-side PII masking before API
- Bedrock: Enable citations for visual understanding
- Fallback templates when LLM fails

## Recent Changes
- Initial project setup with monorepo structure
- Feature specification for healthcare automation
- API contract design (OpenAPI) with capture endpoints
- Data model with FHIR compatibility planned
- Vision-first extraction pipeline design
- Two-stage verification system (Vision + OCR)

## Known Issues
- None yet (new project)

## Quick Wins
- Implement health check endpoint
- Setup database migrations
- Create sample facility seed data
- Basic authentication flow

## Architecture Decisions
- Cloudflare Workers for edge computing speed
- Durable Objects for stateful reminder scheduling
- R2 with TTL for privacy-compliant file storage
- Monorepo for type safety across services
- AI Gateway for rate limiting and fallbacks

---
*Last updated: 2025-09-06 by /plan command*