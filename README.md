# MICHIBIKI - Healthcare Follow-up Automation System

A healthcare automation system that transforms health checkup results into completed medical appointments with zero friction.

## 🎯 Core Features

- **Vision-first PDF Processing**: Claude AI extracts data from health checkup PDFs/images
- **120-char AI Summaries**: Instant understanding of critical health findings
- **One-tap Booking**: Autopilot handles entire appointment process
- **Smart Reminders**: +48h/+7d/+30d notifications with requirement checks
- **Privacy-first**: Workplace notifications without medical details

## 🏗 Architecture

```
MICHIBIKI/
├── api/          # Cloudflare Workers backend (Hono)
├── mobile/       # React Native app (Expo)
├── shared/       # Shared TypeScript types & schemas
└── specs/        # Feature specifications & plans
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+
- Cloudflare account
- Expo CLI

### Installation

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Run development
npm run dev
```

### Development Commands

```bash
# API Development
npm run dev:api          # Start API dev server
npm run test:api         # Run API tests
npm run deploy:api       # Deploy to Cloudflare

# Mobile Development
npm run dev:mobile       # Start Expo
npm run ios             # iOS Simulator
npm run android         # Android Emulator

# Shared
npm run build:shared    # Build shared types
npm run typecheck       # Type check all packages
```

## 📊 Technology Stack

- **Backend**: Cloudflare Workers, Hono, Durable Objects
- **Mobile**: React Native, Expo
- **Database**: PostgreSQL (Hyperdrive), D1
- **Storage**: Cloudflare R2
- **AI**: Claude Sonnet 4 via AI Gateway
- **Languages**: TypeScript throughout

## 🔒 Security & Privacy

- Client-side PII masking before API calls
- Minimal data retention with TTL
- Audit logs for compliance
- No medical details in workplace notifications

## 📝 Documentation

- [Feature Specification](specs/001-pdf-1-120/spec.md)
- [Implementation Plan](specs/001-pdf-1-120/plan.md)
- [API Documentation](specs/001-pdf-1-120/contracts/api-v1.yaml)
- [Data Model](specs/001-pdf-1-120/data-model.md)
- [Tasks](specs/001-pdf-1-120/tasks.md)

## 🧪 Testing

```bash
# Run all tests
npm test

# API tests
npm run test:api

# Mobile tests  
npm run test:mobile

# Contract tests only
npm run test:contract
```

## 🚢 Deployment

```bash
# Deploy API to Cloudflare
cd api && npm run deploy

# Build mobile apps
cd mobile && npm run build:production
```

## 📈 Performance Targets

- API Response: <200ms p95
- OCR Processing: <10s
- Booking Confirmation: <30s
- Mobile UI: 60fps

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.

## 📄 License

Proprietary - All rights reserved

---

**MICHIBIKI** - 「OKは一回。あとは走る」