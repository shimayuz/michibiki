# Research Findings: MICHIBIKI Healthcare Follow-up System

**Feature**: Healthcare Follow-up Automation  
**Date**: 2025-09-06  
**Status**: Complete

## Executive Summary
MICHIBIKI will be built as a monorepo using React Native (Expo) for mobile and Cloudflare Workers for the backend. The architecture prioritizes speed, reliability, and zero-friction user experience, with AI serving as a formatting assistant rather than a decision-maker.

## Technology Decisions

### 1. Monorepo Architecture
**Decision**: Single repository with shared types and schemas  
**Rationale**: 
- Ensures type safety across mobile and API boundaries
- Eliminates data contract mismatches
- Simplifies deployment and versioning
**Alternatives considered**: 
- Separate repos: Rejected due to synchronization overhead
- Microservices: Over-engineered for MVP scope

### 2. Mobile Platform: React Native with Expo
**Decision**: React Native (Expo) for iOS/Android  
**Rationale**:
- Rapid cross-platform development
- Built-in camera for PDF capture
- Push notification support
- OTA updates for quick iterations
**Alternatives considered**:
- Flutter: Less mature ecosystem for healthcare
- Native development: Too slow for 6-day cycles

### 3. Backend: Cloudflare Workers with Hono
**Decision**: Hono framework on Cloudflare Workers  
**Rationale**:
- Edge computing for <200ms response times
- Built-in request validation
- Automatic global distribution
- Zero cold starts
**Alternatives considered**:
- AWS Lambda: Higher latency, complex setup
- Traditional servers: Scaling complexity

### 4. State Management: Durable Objects
**Decision**: Cloudflare Durable Objects for case-by-case state  
**Rationale**:
- Perfect for appointment state machines
- Built-in alarm scheduling for reminders
- Guaranteed consistency per user case
- Automatic failover
**Alternatives considered**:
- Redis: Additional infrastructure
- Database polling: Inefficient for time-based events

### 5. Queue Processing: Cloudflare Queues
**Decision**: Queues for async operations  
**Rationale**:
- Handles facility API calls without blocking
- Automatic retries for failed bookings
- Decouples user experience from external delays
**Alternatives considered**:
- Direct API calls: Would block user flow
- Webhooks: Less reliable, harder to monitor

### 6. Data Storage Strategy
**Decision**: PostgreSQL (Hyperdrive) + R2 for objects  
**Rationale**:
- PostgreSQL for structured data and queries
- R2 for temporary PDFs with TTL
- Hyperdrive for connection pooling
**Alternatives considered**:
- D1 only: Limited for complex queries
- MongoDB: Unnecessary for structured medical data

### 7. AI Integration: Claude Sonnet 4 via AI Gateway
**Decision**: Claude for summarization, not medical decisions  
**Rationale**:
- Best-in-class Japanese language understanding
- JSON schema enforcement for structured output
- AI Gateway for rate limiting and fallbacks
- Clear separation of AI formatting vs medical rules
**Alternatives considered**:
- GPT-4: Less reliable Japanese output
- Local models: Insufficient quality for medical summaries

### 8. OCR Strategy
**Decision**: Cloud OCR initially, ONNX/Tesseract future option  
**Rationale**:
- Fast MVP deployment with cloud services
- Migration path to on-device processing
- Privacy preservation through immediate deletion
**Alternatives considered**:
- On-device only: Too slow for MVP
- Manual entry: Poor user experience

### 9. Authentication: Enterprise SSO + SMS OTP
**Decision**: SAML/OAuth for enterprises, SMS fallback  
**Rationale**:
- Seamless for corporate users
- SMS reaches everyone in Japan
- No password management burden
**Alternatives considered**:
- Email magic links: Slower, less reliable
- Biometric only: Not universally available

### 10. Notification Strategy: Push + SMS
**Decision**: Two-tier notification system  
**Rationale**:
- Push for immediate, low-cost delivery
- SMS for critical reminders
- User preference respected
**Alternatives considered**:
- Email only: Often ignored
- In-app only: Requires app opening

## Medical Integration Patterns

### Facility API Integration
**Finding**: Most Japanese medical facilities lack APIs  
**Solution**: 
- Start with form submission via email/SFTP
- Gradual API adoption as facilities modernize
- Fallback to PDF generation always available

### FHIR Compatibility
**Finding**: FHIR adoption increasing in Japan  
**Solution**:
- Design data model to map to FHIR resources
- QuestionnaireResponse ready for future integration
- Maintain flexibility for non-FHIR systems

### Privacy Compliance
**Finding**: Japanese medical privacy laws strict  
**Solution**:
- Minimal data retention (TTL everything)
- Explicit consent for each action
- Audit logs for all data access
- No medical details in workplace notifications

## Performance Optimizations

### Mobile Performance
- Virtualized lists for facility display
- Image compression before OCR upload
- Offline queue for poor connectivity
- Aggressive caching of facility data

### API Performance
- Edge caching for facility searches
- Parallel facility availability checks
- Optimistic UI updates
- Background sync for non-critical updates

### Reminder Reliability
- Durable Objects guarantee delivery
- Exponential backoff for retries
- User timezone handling
- Smart suppression for acknowledged reminders

## Security Measures

### Data Protection
- TLS everywhere (enforced by Cloudflare)
- Encrypted at rest (R2, PostgreSQL)
- PII tokenization for logs
- Short-lived signed URLs for documents

### Access Control
- JWT with short expiry (15 minutes)
- Refresh tokens with rotation
- Device fingerprinting for mobile
- Rate limiting per user and IP

## Fallback Strategies

### Service Degradation
1. **OCR fails**: Manual indicator entry
2. **AI unavailable**: Template-based summaries
3. **Facility API down**: Email/fax booking
4. **Push fails**: SMS delivery
5. **SMS fails**: In-app notification queue

### Disaster Recovery
- Multi-region Cloudflare deployment
- Database replication
- Immutable audit logs
- Daily encrypted backups

## Development Practices

### Testing Strategy
- Contract tests first (OpenAPI)
- Integration tests with real services
- E2E tests for critical paths
- Load testing with expected scale

### Monitoring
- Structured JSON logging
- Distributed tracing (Cloudflare)
- Real user monitoring (RUM)
- Synthetic monitoring for facilities

### Deployment
- GitOps with automatic rollbacks
- Feature flags for gradual rollouts
- Blue-green deployments
- Instant rollback capability

## Cost Optimization

### Infrastructure Costs
- Cloudflare Workers: Pay per request
- R2: Minimal storage with TTL
- PostgreSQL: Start with smallest tier
- SMS: Bulk pricing negotiation

### Scaling Considerations
- Horizontal scaling automatic
- Database connection pooling
- CDN for static assets
- Lazy loading for mobile

## Future Evolution Path

### Phase 1 (MVP - 6 days)
- Core booking flow
- Basic OCR and summaries
- 3 reminder cycles
- QR code reception

### Phase 2 (Month 1)
- Facility API integrations
- Advanced scheduling preferences
- Family account linking
- Medication reminders

### Phase 3 (Month 3)
- FHIR integration
- AI health insights
- Preventive care suggestions
- Insurance claim assistance

### Phase 4 (Month 6)
- On-device OCR
- Offline mode
- Wearable integration
- Predictive health alerts

## Key Technical Risks

1. **Facility Integration Complexity**
   - Mitigation: Start with email/PDF
   - Gradual API adoption

2. **OCR Accuracy for Handwritten Results**
   - Mitigation: Manual correction UI
   - Feedback loop for improvement

3. **SMS Delivery Reliability**
   - Mitigation: Multiple providers
   - Push notification primary

4. **AI Summary Quality**
   - Mitigation: Template fallbacks
   - Human review for edge cases

## Conclusions

The chosen stack optimizes for:
1. **Speed**: Edge computing, minimal latency
2. **Reliability**: Multiple fallbacks, queued processing
3. **Privacy**: Minimal retention, explicit consent
4. **Scalability**: Serverless, automatic scaling
5. **Maintainability**: Monorepo, shared types, simple architecture

This architecture enables "one tap and done" user experience while maintaining medical-grade reliability and privacy.