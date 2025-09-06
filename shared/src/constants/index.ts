/**
 * MICHIBIKI Shared Constants
 * Centralized constants used across the application
 */

// ============================================================================
// Reminder Intervals
// ============================================================================

export const REMINDER_INTERVALS = {
  /**
   * 48 hours before appointment
   */
  FORTY_EIGHT_HOURS: '48h',
  
  /**
   * 7 days before appointment
   */
  SEVEN_DAYS: '7d',
  
  /**
   * 30 days before appointment
   */
  THIRTY_DAYS: '30d',
  
  /**
   * Custom reminder interval
   */
  CUSTOM: 'custom',
} as const;

/**
 * Reminder interval values in milliseconds
 */
export const REMINDER_INTERVALS_MS = {
  [REMINDER_INTERVALS.FORTY_EIGHT_HOURS]: 48 * 60 * 60 * 1000, // 48 hours
  [REMINDER_INTERVALS.SEVEN_DAYS]: 7 * 24 * 60 * 60 * 1000,    // 7 days
  [REMINDER_INTERVALS.THIRTY_DAYS]: 30 * 24 * 60 * 60 * 1000,  // 30 days
} as const;

// ============================================================================
// API Endpoints
// ============================================================================

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    VERIFY: '/api/auth/verify',
  },
  
  // User management
  USERS: {
    BASE: '/api/users',
    PROFILE: '/api/users/profile',
    PREFERENCES: '/api/users/preferences',
    BY_ID: (id: string) => `/api/users/${id}`,
  },
  
  // Health checkup results
  CHECKUPS: {
    BASE: '/api/checkups',
    UPLOAD: '/api/checkups/upload',
    PROCESS: '/api/checkups/process',
    BY_ID: (id: string) => `/api/checkups/${id}`,
    INDICATORS: (id: string) => `/api/checkups/${id}/indicators`,
    SUMMARY: (id: string) => `/api/checkups/${id}/summary`,
  },
  
  // Vision extraction
  EXTRACTION: {
    BASE: '/api/extraction',
    EXTRACT: '/api/extraction/extract',
    RECONCILE: '/api/extraction/reconcile',
    BY_ID: (id: string) => `/api/extraction/${id}`,
    STATUS: (id: string) => `/api/extraction/${id}/status`,
  },
  
  // Medical facilities
  FACILITIES: {
    BASE: '/api/facilities',
    SEARCH: '/api/facilities/search',
    NEARBY: '/api/facilities/nearby',
    BY_ID: (id: string) => `/api/facilities/${id}`,
    AVAILABILITY: (id: string) => `/api/facilities/${id}/availability`,
    BOOK: (id: string) => `/api/facilities/${id}/book`,
  },
  
  // Appointments
  APPOINTMENTS: {
    BASE: '/api/appointments',
    BY_ID: (id: string) => `/api/appointments/${id}`,
    CANCEL: (id: string) => `/api/appointments/${id}/cancel`,
    CONFIRM: (id: string) => `/api/appointments/${id}/confirm`,
    COMPLETE: (id: string) => `/api/appointments/${id}/complete`,
    QR_CODE: (id: string) => `/api/appointments/${id}/qr`,
  },
  
  // Questionnaires
  QUESTIONNAIRES: {
    BASE: '/api/questionnaires',
    BY_ID: (id: string) => `/api/questionnaires/${id}`,
    SUBMIT: (id: string) => `/api/questionnaires/${id}/submit`,
    SIGNATURE: (id: string) => `/api/questionnaires/${id}/signature`,
    PDF: (id: string) => `/api/questionnaires/${id}/pdf`,
  },
  
  // Reminders
  REMINDERS: {
    BASE: '/api/reminders',
    BY_ID: (id: string) => `/api/reminders/${id}`,
    ACKNOWLEDGE: (id: string) => `/api/reminders/${id}/acknowledge`,
    SNOOZE: (id: string) => `/api/reminders/${id}/snooze`,
    SCHEDULE: '/api/reminders/schedule',
  },
  
  // Workplace notifications
  WORKPLACE: {
    BASE: '/api/workplace',
    NOTIFICATIONS: '/api/workplace/notifications',
    CALENDAR: '/api/workplace/calendar',
    BY_ID: (id: string) => `/api/workplace/notifications/${id}`,
  },
  
  // System health
  HEALTH: {
    CHECK: '/api/health',
    METRICS: '/api/health/metrics',
    STATUS: '/api/health/status',
  },
} as const;

// ============================================================================
// Status Enums
// ============================================================================

export const STATUS_TYPES = {
  // Appointment statuses
  APPOINTMENT_STATUS: {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    CANCELLED: 'cancelled',
    COMPLETED: 'completed',
    NO_SHOW: 'no_show',
  },
  
  // Health checkup result statuses
  CHECKUP_STATUS: {
    UPLOADED: 'uploaded',
    PROCESSING: 'processing',
    PROCESSED: 'processed',
    ERROR: 'error',
  },
  
  // Reminder statuses
  REMINDER_STATUS: {
    PENDING: 'pending',
    SENT: 'sent',
    FAILED: 'failed',
    ACKNOWLEDGED: 'acknowledged',
    SNOOZED: 'snoozed',
  },
  
  // Questionnaire statuses
  QUESTIONNAIRE_STATUS: {
    DRAFT: 'draft',
    COMPLETED: 'completed',
    SUBMITTED: 'submitted',
  },
  
  // Notification statuses
  NOTIFICATION_STATUS: {
    DRAFT: 'draft',
    SENT: 'sent',
    FAILED: 'failed',
  },
} as const;

// ============================================================================
// Medical Categories
// ============================================================================

export const MEDICAL_CATEGORIES = {
  BLOOD_PRESSURE: 'blood_pressure',
  GLUCOSE: 'glucose',
  CHOLESTEROL: 'cholesterol',
  LIVER: 'liver',
  KIDNEY: 'kidney',
  OTHER: 'other',
} as const;

export const MEDICAL_CATEGORY_LABELS = {
  [MEDICAL_CATEGORIES.BLOOD_PRESSURE]: {
    ja: '血圧',
    en: 'Blood Pressure',
  },
  [MEDICAL_CATEGORIES.GLUCOSE]: {
    ja: '血糖値',
    en: 'Blood Glucose',
  },
  [MEDICAL_CATEGORIES.CHOLESTEROL]: {
    ja: 'コレステロール',
    en: 'Cholesterol',
  },
  [MEDICAL_CATEGORIES.LIVER]: {
    ja: '肝機能',
    en: 'Liver Function',
  },
  [MEDICAL_CATEGORIES.KIDNEY]: {
    ja: '腎機能',
    en: 'Kidney Function',
  },
  [MEDICAL_CATEGORIES.OTHER]: {
    ja: 'その他',
    en: 'Other',
  },
} as const;

// ============================================================================
// Severity Levels
// ============================================================================

export const SEVERITY_LEVELS = {
  NORMAL: 'normal',
  MILD: 'mild',
  MODERATE: 'moderate',
  SEVERE: 'severe',
} as const;

export const SEVERITY_LABELS = {
  [SEVERITY_LEVELS.NORMAL]: {
    ja: '正常',
    en: 'Normal',
  },
  [SEVERITY_LEVELS.MILD]: {
    ja: '軽度',
    en: 'Mild',
  },
  [SEVERITY_LEVELS.MODERATE]: {
    ja: '中等度',
    en: 'Moderate',
  },
  [SEVERITY_LEVELS.SEVERE]: {
    ja: '重度',
    en: 'Severe',
  },
} as const;

// ============================================================================
// Follow-up Urgency Levels
// ============================================================================

export const FOLLOW_UP_URGENCY = {
  IMMEDIATE: 'immediate',
  SOON: 'soon',
  ROUTINE: 'routine',
} as const;

export const FOLLOW_UP_URGENCY_LABELS = {
  [FOLLOW_UP_URGENCY.IMMEDIATE]: {
    ja: '緊急',
    en: 'Immediate',
  },
  [FOLLOW_UP_URGENCY.SOON]: {
    ja: '早急',
    en: 'Soon',
  },
  [FOLLOW_UP_URGENCY.ROUTINE]: {
    ja: '定期',
    en: 'Routine',
  },
} as const;

// ============================================================================
// Notification Preferences
// ============================================================================

export const REMINDER_TIMING = {
  AGGRESSIVE: 'aggressive',
  NORMAL: 'normal',
  GENTLE: 'gentle',
} as const;

export const DELIVERY_METHODS = {
  PUSH: 'push',
  SMS: 'sms',
  BOTH: 'both',
} as const;

// ============================================================================
// File Size and Format Limits
// ============================================================================

export const FILE_LIMITS = {
  MAX_PDF_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  SUPPORTED_FORMATS: ['pdf', 'jpg', 'jpeg', 'png'] as const,
  MAX_PAGES: 20, // Maximum pages per PDF
} as const;

// ============================================================================
// OCR and Processing Limits
// ============================================================================

export const PROCESSING_LIMITS = {
  MIN_CONFIDENCE_THRESHOLD: 0.7, // Minimum OCR confidence required
  MAX_PROCESSING_TIME: 5 * 60 * 1000, // 5 minutes in milliseconds
  RETRY_ATTEMPTS: 3, // Maximum retry attempts for failed processing
  SUMMARY_MAX_LENGTH: 120, // Maximum character length for AI summary
} as const;

// ============================================================================
// Business Rules
// ============================================================================

export const BUSINESS_RULES = {
  // Appointment scheduling
  MIN_ADVANCE_BOOKING_HOURS: 24, // Minimum hours before appointment
  MAX_ADVANCE_BOOKING_DAYS: 90, // Maximum days in advance
  
  // Reminder scheduling
  DEFAULT_REMINDER_INTERVALS: [
    REMINDER_INTERVALS.THIRTY_DAYS,
    REMINDER_INTERVALS.SEVEN_DAYS,
    REMINDER_INTERVALS.FORTY_EIGHT_HOURS,
  ],
  
  // Data retention
  PDF_RETENTION_DAYS: 30, // Days to keep original PDF files
  SIGNED_URL_TTL_HOURS: 24, // Hours before signed URLs expire
  QR_CODE_TTL_DAYS: 7, // Days to keep QR codes after appointment
  
  // Facility search
  DEFAULT_SEARCH_RADIUS_KM: 10, // Default search radius in kilometers
  MAX_SEARCH_RESULTS: 50, // Maximum facilities returned in search
} as const;

// ============================================================================
// Validation Patterns
// ============================================================================

export const VALIDATION_PATTERNS = {
  // Phone number (E.164 format)
  PHONE_E164: /^\+[1-9]\d{1,14}$/,
  
  // Japanese postal code
  POSTAL_CODE_JP: /^\d{3}-\d{4}$/,
  
  // Time format (HH:MM)
  TIME_FORMAT: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
  
  // UUID format
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  
  // Employee ID (alphanumeric, 3-20 characters)
  EMPLOYEE_ID: /^[A-Za-z0-9]{3,20}$/,
} as const;

// ============================================================================
// Default Values
// ============================================================================

export const DEFAULT_VALUES = {
  LANGUAGE: 'ja' as const,
  TIMEZONE: 'Asia/Tokyo',
  REMINDER_TIMING: REMINDER_TIMING.NORMAL,
  FACILITY_TYPE: 'clinic' as const,
  BOOKING_METHOD: 'autopilot' as const,
  OCR_CONFIDENCE: 0.8,
  SEARCH_RADIUS_KM: 5,
} as const;

// ============================================================================
// Error Codes
// ============================================================================

export const ERROR_CODES = {
  // Authentication errors
  AUTH_INVALID_TOKEN: 'AUTH_INVALID_TOKEN',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_INSUFFICIENT_PERMISSIONS: 'AUTH_INSUFFICIENT_PERMISSIONS',
  
  // Validation errors
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  INVALID_FILE_FORMAT: 'INVALID_FILE_FORMAT',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  
  // Processing errors
  OCR_PROCESSING_FAILED: 'OCR_PROCESSING_FAILED',
  EXTRACTION_CONFIDENCE_TOO_LOW: 'EXTRACTION_CONFIDENCE_TOO_LOW',
  DOCUMENT_QUALITY_POOR: 'DOCUMENT_QUALITY_POOR',
  
  // Booking errors
  FACILITY_NOT_AVAILABLE: 'FACILITY_NOT_AVAILABLE',
  APPOINTMENT_SLOT_TAKEN: 'APPOINTMENT_SLOT_TAKEN',
  BOOKING_DEADLINE_PASSED: 'BOOKING_DEADLINE_PASSED',
  
  // System errors
  EXTERNAL_API_ERROR: 'EXTERNAL_API_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;