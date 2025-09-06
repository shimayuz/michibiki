/**
 * MICHIBIKI Vision Extraction Schemas
 * Zod schemas for validating Vision API extraction results
 */

import { z } from 'zod';

// ============================================================================
// Patient Information Schema
// ============================================================================

export const PatientInfoSchema = z.object({
  name: z.string().min(1, 'Patient name is required'),
  nameKana: z.string().optional(),
  employeeId: z.string().optional(),
  dateOfBirth: z.string().optional().describe('Date in YYYY-MM-DD format'),
  gender: z.enum(['male', 'female', 'other']).optional(),
  age: z.number().int().min(0).max(150).optional(),
  companyName: z.string().optional(),
  checkupDate: z.string().describe('Date in YYYY-MM-DD format'),
  checkupLocation: z.string().optional(),
  checkupType: z.string().optional().describe('Type of health checkup'),
});

export type PatientInfo = z.infer<typeof PatientInfoSchema>;

// ============================================================================
// Exam Item Schema
// ============================================================================

export const ExamItemSchema = z.object({
  category: z.enum([
    'blood_pressure',
    'glucose',
    'cholesterol', 
    'liver',
    'kidney',
    'other'
  ]).describe('Medical category of the exam item'),
  
  name: z.string().min(1, 'Exam item name is required').describe('Name of the exam (e.g., "収縮期血圧")'),
  
  value: z.string().min(1, 'Exam value is required').describe('Measured value as extracted from document'),
  
  unit: z.string().describe('Unit of measurement (e.g., "mmHg", "mg/dL")'),
  
  normalRange: z.string().optional().describe('Normal range reference if available'),
  
  isAbnormal: z.boolean().describe('Whether the value is outside normal range'),
  
  severity: z.enum(['normal', 'mild', 'moderate', 'severe']).describe('Severity assessment'),
  
  recommendedAction: z.string().optional().describe('Suggested follow-up action if any'),
  
  confidence: z.number().min(0).max(1).describe('OCR confidence score for this item'),
  
  position: z.object({
    page: z.number().int().min(1).describe('Page number where item was found'),
    boundingBox: z.object({
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number(),
    }).optional().describe('Bounding box coordinates on the page'),
  }).describe('Position information in the document'),
});

export type ExamItem = z.infer<typeof ExamItemSchema>;

// ============================================================================
// Extraction Result Schema
// ============================================================================

export const ExtractionResultSchema = z.object({
  // Document metadata
  documentId: z.string().uuid('Invalid document ID format'),
  
  extractionId: z.string().uuid('Invalid extraction ID format'),
  
  processedAt: z.string().datetime('Invalid datetime format'),
  
  processingDuration: z.number().min(0).describe('Processing time in milliseconds'),
  
  // Overall confidence and quality metrics
  overallConfidence: z.number().min(0).max(1).describe('Overall OCR confidence score'),
  
  documentQuality: z.enum(['excellent', 'good', 'fair', 'poor']).describe('Document image quality assessment'),
  
  // Extracted patient information
  patientInfo: PatientInfoSchema,
  
  // Extracted exam items
  examItems: z.array(ExamItemSchema).min(1, 'At least one exam item must be extracted'),
  
  // Summary and follow-up assessment
  summary: z.string().max(120, 'Summary must be 120 characters or less').describe('AI-generated summary'),
  
  requiresFollowUp: z.boolean().describe('Whether follow-up medical attention is needed'),
  
  followUpUrgency: z.enum(['immediate', 'soon', 'routine']).optional().describe('Urgency level if follow-up required'),
  
  followUpReasons: z.array(z.string()).optional().describe('Reasons why follow-up is recommended'),
  
  // Quality indicators
  qualityMetrics: z.object({
    textClarity: z.number().min(0).max(1).describe('Text clarity score'),
    structuralConsistency: z.number().min(0).max(1).describe('Document structure consistency'),
    completeness: z.number().min(0).max(1).describe('Percentage of expected fields extracted'),
    anomalousValues: z.number().int().min(0).describe('Number of potentially erroneous values detected'),
  }).describe('Document processing quality metrics'),
  
  // Error handling
  warnings: z.array(z.object({
    type: z.enum(['low_confidence', 'missing_data', 'format_anomaly', 'value_inconsistency']),
    message: z.string(),
    affectedItems: z.array(z.string()).optional().describe('Exam item names affected by this warning'),
  })).optional().describe('Processing warnings'),
  
  errors: z.array(z.object({
    type: z.enum(['ocr_failure', 'parsing_error', 'validation_failure']),
    message: z.string(),
    severity: z.enum(['low', 'medium', 'high']),
  })).optional().describe('Processing errors'),
});

export type ExtractionResult = z.infer<typeof ExtractionResultSchema>;

// ============================================================================
// Reconciliation Schema
// ============================================================================

export const ReconciliationRequestSchema = z.object({
  originalExtractionId: z.string().uuid('Invalid extraction ID format'),
  
  userCorrections: z.array(z.object({
    examItemId: z.string().optional().describe('ID of exam item being corrected, if applicable'),
    field: z.string().describe('Field name being corrected'),
    originalValue: z.string().describe('Original extracted value'),
    correctedValue: z.string().describe('User-corrected value'),
    correctionReason: z.enum([
      'ocr_error',
      'misclassification',
      'missing_data',
      'wrong_interpretation',
      'other'
    ]).describe('Reason for the correction'),
    confidence: z.number().min(0).max(1).describe('User confidence in correction'),
  })).min(1, 'At least one correction must be provided'),
  
  correctedBy: z.string().describe('User ID who made the corrections'),
  
  correctedAt: z.string().datetime('Invalid datetime format'),
  
  notes: z.string().optional().describe('Additional notes about the corrections'),
});

export type ReconciliationRequest = z.infer<typeof ReconciliationRequestSchema>;

export const ReconciliationResultSchema = z.object({
  reconciliationId: z.string().uuid('Invalid reconciliation ID format'),
  
  originalExtractionId: z.string().uuid('Invalid extraction ID format'),
  
  updatedExtractionResult: ExtractionResultSchema,
  
  appliedCorrections: z.array(z.object({
    field: z.string(),
    originalValue: z.string(),
    correctedValue: z.string(),
    impactedFields: z.array(z.string()).optional().describe('Other fields affected by this correction'),
  })),
  
  qualityImprovement: z.object({
    confidenceIncrease: z.number().describe('Improvement in overall confidence score'),
    resolvedWarnings: z.number().int().min(0).describe('Number of warnings resolved'),
    additionalWarnings: z.number().int().min(0).describe('New warnings introduced'),
  }).describe('Quality metrics improvement from reconciliation'),
  
  processedAt: z.string().datetime('Invalid datetime format'),
  
  processingDuration: z.number().min(0).describe('Reconciliation processing time in milliseconds'),
});

export type ReconciliationResult = z.infer<typeof ReconciliationResultSchema>;

// ============================================================================
// Validation Helpers
// ============================================================================

/**
 * Validates an extraction result and returns detailed error information
 */
export function validateExtractionResult(data: unknown): {
  success: boolean;
  data?: ExtractionResult;
  errors?: Array<{ path: string; message: string }>;
} {
  const result = ExtractionResultSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  return {
    success: false,
    errors: result.error.errors.map(err => ({
      path: err.path.join('.'),
      message: err.message,
    })),
  };
}

/**
 * Validates patient info and returns detailed error information
 */
export function validatePatientInfo(data: unknown): {
  success: boolean;
  data?: PatientInfo;
  errors?: Array<{ path: string; message: string }>;
} {
  const result = PatientInfoSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  return {
    success: false,
    errors: result.error.errors.map(err => ({
      path: err.path.join('.'),
      message: err.message,
    })),
  };
}

/**
 * Validates reconciliation request and returns detailed error information
 */
export function validateReconciliationRequest(data: unknown): {
  success: boolean;
  data?: ReconciliationRequest;
  errors?: Array<{ path: string; message: string }>;
} {
  const result = ReconciliationRequestSchema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  return {
    success: false,
    errors: result.error.errors.map(err => ({
      path: err.path.join('.'),
      message: err.message,
    })),
  };
}