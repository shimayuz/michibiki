# Data Model: MICHIBIKI Healthcare System

**Version**: 1.0.0  
**Date**: 2025-09-06  
**Status**: Draft

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ HealthCheckupResult : has
    User ||--o{ Appointment : books
    User ||--o{ Reminder : receives
    User ||--o{ WorkplaceNotification : generates
    
    HealthCheckupResult ||--o{ HealthIndicator : contains
    HealthCheckupResult ||--o{ Appointment : triggers
    
    Appointment }o--|| MedicalFacility : at
    Appointment ||--o| Questionnaire : has
    Appointment ||--o{ Reminder : schedules
    
    Questionnaire ||--o{ QuestionnaireAnswer : contains
    
    MedicalFacility ||--o{ FacilityAvailability : has
```

## Core Entities

### 1. User
Represents an employee who receives health checkup results and books appointments.

```typescript
interface User {
  id: string;                    // UUID
  employeeId: string;            // Company employee ID
  companyId: string;             // Company identifier
  phoneNumber: string;           // E.164 format for SMS
  email?: string;                // Optional email
  preferredLanguage: 'ja' | 'en'; // Language preference
  notificationPreferences: {
    push: boolean;
    sms: boolean;
    reminderTiming: 'aggressive' | 'normal' | 'gentle';
  };
  timezone: string;              // IANA timezone
  createdAt: Date;
  updatedAt: Date;
}
```

### 2. HealthCheckupResult
Digital representation of health examination results.

```typescript
interface HealthCheckupResult {
  id: string;                    // UUID
  userId: string;                // Foreign key to User
  checkupDate: Date;             // Date of examination
  uploadedAt: Date;              // When PDF was uploaded
  originalFileUrl?: string;      // R2 signed URL (expires)
  ocrProcessedAt?: Date;         // OCR completion time
  ocrConfidence: number;         // 0-1 confidence score
  summary: string;               // 120-character AI summary
  summaryGeneratedAt: Date;
  requiresFollowUp: boolean;     // Needs medical attention
  followUpUrgency: 'immediate' | 'soon' | 'routine';
  status: 'uploaded' | 'processing' | 'processed' | 'error';
  createdAt: Date;
  updatedAt: Date;
}
```

### 3. HealthIndicator
Individual health metrics extracted from checkup results.

```typescript
interface HealthIndicator {
  id: string;                    // UUID
  checkupResultId: string;       // Foreign key to HealthCheckupResult
  category: 'blood_pressure' | 'glucose' | 'cholesterol' | 'liver' | 'kidney' | 'other';
  name: string;                  // Indicator name (e.g., "収縮期血圧")
  value: string;                 // Measured value
  unit: string;                  // Unit of measurement
  normalRange?: string;          // Normal range for reference
  isAbnormal: boolean;           // Outside normal range
  severity: 'normal' | 'mild' | 'moderate' | 'severe';
  recommendedAction?: string;    // Suggested follow-up
  createdAt: Date;
}
```

### 4. MedicalFacility
Healthcare provider information.

```typescript
interface MedicalFacility {
  id: string;                    // UUID
  name: string;                  // Facility name
  nameKana?: string;             // Name in Katakana
  type: 'hospital' | 'clinic' | 'specialist';
  specializations: string[];     // Medical specialties
  address: {
    postalCode: string;
    prefecture: string;
    city: string;
    street: string;
    building?: string;
  };
  location: {
    latitude: number;
    longitude: number;
  };
  contactInfo: {
    phone: string;
    fax?: string;
    email?: string;
    bookingEmail?: string;       // For email-based bookings
  };
  bookingMethods: ('api' | 'email' | 'fax' | 'phone')[];
  apiEndpoint?: string;          // If API booking available
  acceptsQrCheckin: boolean;     // Supports QR code check-in
  businessHours: {
    [key: string]: {             // monday, tuesday, etc.
      open: string;              // HH:MM format
      close: string;             // HH:MM format
      breaks?: Array<{
        start: string;
        end: string;
      }>;
    };
  };
  holidays: Date[];              // Closed dates
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### 5. FacilityAvailability
Real-time availability slots for facilities.

```typescript
interface FacilityAvailability {
  id: string;                    // UUID
  facilityId: string;            // Foreign key to MedicalFacility
  date: Date;                    // Availability date
  timeSlot: string;              // HH:MM format
  isAvailable: boolean;
  maxAppointments: number;       // Capacity
  currentAppointments: number;   // Current bookings
  lastChecked: Date;             // Last availability check
  createdAt: Date;
  updatedAt: Date;
}
```

### 6. Appointment
Scheduled medical visit.

```typescript
interface Appointment {
  id: string;                    // UUID
  userId: string;                // Foreign key to User
  facilityId: string;            // Foreign key to MedicalFacility
  checkupResultId: string;       // Foreign key to HealthCheckupResult
  scheduledDate: Date;
  scheduledTime: string;         // HH:MM format
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
  bookingMethod: 'autopilot' | 'manual';
  confirmationCode?: string;     // From facility
  qrCode?: string;               // For check-in
  requirements: {
    fasting?: boolean;
    bringDocuments?: string[];
    otherInstructions?: string;
  };
  bookingAttempts: Array<{
    facilityId: string;
    attemptedAt: Date;
    result: 'success' | 'failed' | 'no_availability';
    errorReason?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  cancelledAt?: Date;
  cancellationReason?: string;
}
```

### 7. Questionnaire
Pre-visit medical questionnaire.

```typescript
interface Questionnaire {
  id: string;                    // UUID
  appointmentId: string;         // Foreign key to Appointment
  templateVersion: string;       // Questionnaire template version
  preFilledData: object;         // Auto-filled from checkup
  status: 'draft' | 'completed' | 'submitted';
  signatureUrl?: string;         // Digital signature image
  signedAt?: Date;
  submittedAt?: Date;
  submissionMethod?: 'qr' | 'email' | 'fax';
  pdfUrl?: string;               // Generated PDF (signed URL)
  createdAt: Date;
  updatedAt: Date;
}
```

### 8. QuestionnaireAnswer
Individual answers in questionnaire.

```typescript
interface QuestionnaireAnswer {
  id: string;                    // UUID
  questionnaireId: string;       // Foreign key to Questionnaire
  questionId: string;            // Question identifier
  questionText: string;
  answerType: 'text' | 'number' | 'boolean' | 'date' | 'choice';
  answer: any;                   // Answer value
  isAutoFilled: boolean;         // Pre-filled from checkup
  userModified: boolean;         // User changed the auto-fill
  createdAt: Date;
  updatedAt: Date;
}
```

### 9. Reminder
Scheduled notification for appointments.

```typescript
interface Reminder {
  id: string;                    // UUID
  userId: string;                // Foreign key to User
  appointmentId: string;         // Foreign key to Appointment
  type: '48h' | '7d' | '30d' | 'custom';
  scheduledFor: Date;            // When to send
  status: 'pending' | 'sent' | 'failed' | 'acknowledged' | 'snoozed';
  deliveryMethod: 'push' | 'sms' | 'both';
  message: {
    title: string;
    body: string;
    actionUrl?: string;
  };
  requirementsCheck?: {
    checked: boolean;
    metRequirements: boolean;
    missingItems?: string[];
  };
  attempts: Array<{
    attemptedAt: Date;
    method: 'push' | 'sms';
    success: boolean;
    errorReason?: string;
  }>;
  acknowledgedAt?: Date;
  snoozedUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### 10. WorkplaceNotification
Privacy-safe absence notification for employers.

```typescript
interface WorkplaceNotification {
  id: string;                    // UUID
  userId: string;                // Foreign key to User
  appointmentId: string;         // Foreign key to Appointment
  recipientEmail?: string;       // Supervisor email
  type: 'absence_notice' | 'calendar_block';
  content: {
    subject: string;             // Generic subject (no medical details)
    body: string;                // Professional absence message
    startTime: Date;
    endTime: Date;
    isAllDay: boolean;
  };
  icsFileUrl?: string;           // Calendar file (signed URL)
  status: 'draft' | 'sent' | 'failed';
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

## State Transitions

### Appointment Status Flow
```
pending → confirmed → completed
   ↓         ↓
cancelled  no_show
```

### Questionnaire Status Flow
```
draft → completed → submitted
```

### Reminder Status Flow
```
pending → sent → acknowledged
           ↓
        failed → (retry) → sent
           ↓
        snoozed → pending
```

## Validation Rules

### User
- `phoneNumber`: Must be valid E.164 format
- `email`: Must be valid email format if provided
- `timezone`: Must be valid IANA timezone

### HealthCheckupResult
- `summary`: Maximum 120 characters
- `ocrConfidence`: Must be between 0 and 1
- `followUpUrgency`: Required if `requiresFollowUp` is true

### Appointment
- `scheduledDate`: Must be future date
- `scheduledTime`: Must be valid HH:MM format
- Cannot transition from `completed` or `cancelled` status

### MedicalFacility
- `location`: Latitude between -90 and 90, longitude between -180 and 180
- `businessHours`: Open time must be before close time
- `apiEndpoint`: Must be valid URL if provided

### Questionnaire
- `signatureUrl`: Required when status is `completed`
- `submittedAt`: Required when status is `submitted`

## Indexes

### Performance Indexes
```sql
-- User queries
CREATE INDEX idx_user_phone ON users(phone_number);
CREATE INDEX idx_user_company ON users(company_id);

-- Appointment queries
CREATE INDEX idx_appointment_user_date ON appointments(user_id, scheduled_date);
CREATE INDEX idx_appointment_facility_date ON appointments(facility_id, scheduled_date);
CREATE INDEX idx_appointment_status ON appointments(status);

-- Facility search
CREATE INDEX idx_facility_location ON medical_facilities USING GIST(location);
CREATE INDEX idx_facility_active ON medical_facilities(is_active);

-- Reminder scheduling
CREATE INDEX idx_reminder_scheduled ON reminders(scheduled_for, status);
CREATE INDEX idx_reminder_user ON reminders(user_id);

-- Health results
CREATE INDEX idx_checkup_user ON health_checkup_results(user_id);
CREATE INDEX idx_checkup_followup ON health_checkup_results(requires_follow_up);
```

## Data Retention Policies

### Permanent Storage
- User profiles
- Appointment records (for medical history)
- Anonymized health indicators (for analytics)

### Temporary Storage (with TTL)
- Original PDF files: 30 days
- Signed URLs: 24 hours
- QR codes: Until appointment completed + 7 days
- ICS calendar files: 7 days
- Questionnaire PDFs: 90 days

### Immediate Deletion
- PII in logs (never stored)
- Payment information (if implemented)
- Biometric data (if implemented)

## Privacy Considerations

1. **Minimal Data Collection**: Only collect necessary medical data
2. **Encryption**: All PII encrypted at rest
3. **Access Logging**: Audit trail for all data access
4. **Data Anonymization**: Health trends use anonymized data
5. **Consent Tracking**: Explicit consent for each data use
6. **Right to Deletion**: User can request data deletion (except legal requirements)

## FHIR Mapping (Future)

### Resource Mappings
- `User` → FHIR Patient
- `HealthCheckupResult` → FHIR DiagnosticReport
- `HealthIndicator` → FHIR Observation
- `Appointment` → FHIR Appointment
- `Questionnaire` → FHIR QuestionnaireResponse
- `MedicalFacility` → FHIR Organization/Location

---

*This data model is designed for scalability, privacy, and future FHIR compatibility while maintaining simplicity for the MVP implementation.*