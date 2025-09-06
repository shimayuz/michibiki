# MICHIBIKI Quickstart Guide

**Version**: 1.0.0  
**Date**: 2025-09-06  
**Time to Complete**: ~30 minutes

## Prerequisites

- Node.js 18+ and npm/yarn installed
- Cloudflare account with Workers enabled
- Expo CLI installed (`npm install -g expo-cli`)
- iOS Simulator or Android Emulator (or physical device with Expo Go)
- Sample health checkup PDF for testing

## 1. Environment Setup (5 minutes)

### Clone and Install
```bash
# Clone the repository
git clone https://github.com/your-org/michibiki.git
cd michibiki

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
```

### Configure Environment
Edit `.env.local` with your credentials:
```env
# Cloudflare
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_API_TOKEN=your_api_token
CLOUDFLARE_R2_ACCESS_KEY=your_r2_key
CLOUDFLARE_R2_SECRET_KEY=your_r2_secret

# Database
DATABASE_URL=postgresql://user:pass@host:5432/michibiki

# AI
CLAUDE_API_KEY=your_claude_api_key

# SMS (Twilio)
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
```

## 2. Backend Setup (5 minutes)

### Deploy Cloudflare Workers
```bash
# Navigate to API directory
cd api

# Login to Cloudflare
npx wrangler login

# Deploy Workers
npm run deploy

# Run database migrations
npm run migrate

# Seed sample facilities
npm run seed
```

### Verify API Deployment
```bash
# Test health endpoint
curl https://api.michibiki.health/v1/health

# Expected response:
# {"status":"healthy","timestamp":"2025-09-06T10:00:00Z"}
```

## 3. Mobile App Setup (5 minutes)

### Start Mobile Development
```bash
# Navigate to mobile directory
cd ../mobile

# Start Expo development server
npm start

# For iOS Simulator (Mac only)
npm run ios

# For Android Emulator
npm run android

# For physical device: Scan QR code with Expo Go app
```

## 4. End-to-End Test Flow (15 minutes)

### Step 1: User Registration
1. Open the mobile app
2. Enter phone number: `+81 90 1234 5678`
3. Verify SMS OTP
4. Grant notification permissions

### Step 2: Upload Health Checkup
1. Tap "健診結果をアップロード" (Upload Health Results)
2. Select sample PDF: `test/fixtures/sample-checkup.pdf`
3. Wait for OCR processing (~10 seconds)
4. Verify 120-character summary appears

**Expected Result**: Summary card shows:
```
血圧140/90、血糖値126で要再検査。早期の内科受診で生活習慣改善指導を受けることで、投薬なしでの改善可能性あり。
```

### Step 3: View Facility Recommendations
1. App automatically displays 3-4 nearby facilities
2. Each shows distance and availability
3. Verify facilities are sorted by distance

**Expected Facilities**:
- 田中内科クリニック (0.8km) - 本日空き
- 山田総合病院 (1.2km) - 明日午前
- 鈴木医院 (2.1km) - 本日午後

### Step 4: Autopilot Booking
1. Tap "予約を依頼する" (Request Booking)
2. Observe booking progress indicator
3. Wait for confirmation (~30 seconds)

**Success Criteria**:
- ✅ Booking confirmed notification
- ✅ QR code displayed
- ✅ Calendar event created

### Step 5: Questionnaire Generation
1. Navigate to "問診票" (Questionnaire)
2. Review pre-filled answers
3. Add digital signature
4. Tap "送信" (Submit)

**Validation**:
- Pre-filled fields match checkup data
- Signature captured correctly
- Submission confirmation received

### Step 6: Reminder Verification
1. Close app and wait 2 minutes
2. Verify push notification received
3. Check SMS fallback (if push fails)

**Expected Notifications**:
- Immediate: Booking confirmation
- +48h: "明後日の予約をお忘れなく"
- +7d: Follow-up reminder

### Step 7: Workplace Notification
1. Navigate to "職場への連絡" (Workplace Notice)
2. Enter supervisor email
3. Send absence notification

**Check Email Contains**:
- Generic subject (no medical details)
- Professional absence message
- .ics calendar attachment

## 5. Test Data Reset

### Clean Test Environment
```bash
# Reset database
npm run db:reset

# Clear R2 storage
npm run storage:clear

# Reset user accounts
npm run test:cleanup
```

## Common Issues & Solutions

### Issue: OCR fails on PDF
**Solution**: Ensure PDF is readable, not scanned at angle. Use provided sample PDFs.

### Issue: No facilities found
**Solution**: Check location permissions, ensure seed data loaded correctly.

### Issue: SMS not received
**Solution**: Verify Twilio credentials, check phone number format.

### Issue: Push notifications not working
**Solution**: Ensure app has notification permissions, check Expo Push token.

## Performance Benchmarks

The following should be achieved in test environment:

| Operation | Target | Actual |
|-----------|--------|--------|
| PDF Upload | <3s | _____ |
| OCR Processing | <10s | _____ |
| Summary Generation | <2s | _____ |
| Facility Search | <200ms | _____ |
| Booking Confirmation | <30s | _____ |
| Questionnaire Load | <1s | _____ |

## Integration Test Suite

Run automated tests:
```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# E2E tests (requires running services)
npm run test:e2e

# Full test suite
npm run test:all
```

## Production Readiness Checklist

Before going live, ensure:

- [ ] All API endpoints return <200ms p95
- [ ] Error rate <0.1%
- [ ] SMS delivery rate >99%
- [ ] Push notification delivery >95%
- [ ] All critical paths have E2E tests
- [ ] Security audit completed
- [ ] HIPAA compliance verified
- [ ] Load testing passed (1000 concurrent users)
- [ ] Disaster recovery tested
- [ ] Monitoring alerts configured

## Support & Debugging

### View Logs
```bash
# API logs
npx wrangler tail

# Mobile logs
expo logs

# Database queries
npm run db:logs
```

### Debug Mode
```bash
# Enable verbose logging
export DEBUG=michibiki:*

# Run with debug
npm run dev:debug
```

### Health Monitoring
- API Status: https://status.michibiki.health
- Metrics Dashboard: https://metrics.michibiki.health
- Error Tracking: Sentry dashboard

## Next Steps

1. **Customize Branding**: Update `mobile/src/theme/` with company colors
2. **Add Facilities**: Import real facility data via `scripts/import-facilities.js`
3. **Configure Domains**: Point custom domains to Cloudflare Workers
4. **Setup Analytics**: Enable Cloudflare Analytics and custom events
5. **Production Deployment**: Follow `docs/deployment.md` for production setup

---

**Need Help?**
- Documentation: `docs/`
- API Reference: `specs/001-pdf-1-120/contracts/`
- Support: support@michibiki.health

**Quick Links**:
- [API Documentation](./contracts/api-v1.yaml)
- [Data Model](./data-model.md)
- [Implementation Plan](./plan.md)
- [Research Notes](./research.md)