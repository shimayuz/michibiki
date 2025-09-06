/**
 * MICHIBIKI Core Type Definitions
 * Based on data model specifications from specs/001-pdf-1-120/data-model.md
 */

// ============================================================================
// User Interface
// ============================================================================

export interface User {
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

// ============================================================================
// Health Checkup Result Interface
// ============================================================================

export interface HealthCheckupResult {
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

// ============================================================================
// Health Indicator Interface
// ============================================================================

export interface HealthIndicator {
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

// ============================================================================
// Medical Facility Interface
// ============================================================================

export interface MedicalFacility {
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

// ============================================================================
// Facility Availability Interface
// ============================================================================

export interface FacilityAvailability {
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

// ============================================================================
// Appointment Interface
// ============================================================================

export interface Appointment {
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

// ============================================================================
// Questionnaire Interface
// ============================================================================

export interface Questionnaire {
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

// ============================================================================
// Questionnaire Answer Interface
// ============================================================================

export interface QuestionnaireAnswer {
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

// ============================================================================
// Reminder Interface
// ============================================================================

export interface Reminder {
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

// ============================================================================
// Workplace Notification Interface
// ============================================================================

export interface WorkplaceNotification {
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

// ============================================================================
// Additional Type Aliases and Enums
// ============================================================================

// Status enums for type safety
export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
export type CheckupResultStatus = 'uploaded' | 'processing' | 'processed' | 'error';
export type ReminderType = '48h' | '7d' | '30d' | 'custom';
export type ReminderStatus = 'pending' | 'sent' | 'failed' | 'acknowledged' | 'snoozed';
export type QuestionnaireStatus = 'draft' | 'completed' | 'submitted';
export type HealthIndicatorCategory = 'blood_pressure' | 'glucose' | 'cholesterol' | 'liver' | 'kidney' | 'other';
export type HealthIndicatorSeverity = 'normal' | 'mild' | 'moderate' | 'severe';
export type FollowUpUrgency = 'immediate' | 'soon' | 'routine';
export type FacilityType = 'hospital' | 'clinic' | 'specialist';
export type BookingMethod = 'api' | 'email' | 'fax' | 'phone';
export type DeliveryMethod = 'push' | 'sms' | 'both';
export type Language = 'ja' | 'en';
export type ReminderTiming = 'aggressive' | 'normal' | 'gentle';
export type AnswerType = 'text' | 'number' | 'boolean' | 'date' | 'choice';
export type SubmissionMethod = 'qr' | 'email' | 'fax';
export type NotificationType = 'absence_notice' | 'calendar_block';
export type NotificationStatus = 'draft' | 'sent' | 'failed';