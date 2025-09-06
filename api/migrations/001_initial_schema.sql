-- MICHIBIKI Healthcare System Initial Schema
-- Migration: 001_initial_schema.sql
-- Created: 2025-09-06
-- Description: Creates all core tables for the healthcare system

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable PostGIS for location data
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================================================
-- USERS TABLE
-- ============================================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id VARCHAR(100) NOT NULL,
    company_id VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) NOT NULL, -- E.164 format
    email VARCHAR(255),
    preferred_language VARCHAR(2) NOT NULL DEFAULT 'ja' CHECK (preferred_language IN ('ja', 'en')),
    notification_preferences JSONB NOT NULL DEFAULT '{
        "push": true,
        "sms": true,
        "reminderTiming": "normal"
    }',
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Tokyo',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_phone_format CHECK (phone_number ~ '^\+[1-9]\d{1,14}$'),
    CONSTRAINT valid_email_format CHECK (email IS NULL OR email ~ '^[^@]+@[^@]+\.[^@]+$'),
    CONSTRAINT valid_notification_prefs CHECK (
        notification_preferences ? 'push' AND 
        notification_preferences ? 'sms' AND 
        notification_preferences ? 'reminderTiming' AND
        notification_preferences->>'reminderTiming' IN ('aggressive', 'normal', 'gentle')
    ),
    CONSTRAINT unique_employee_company UNIQUE (employee_id, company_id)
);

-- ============================================================================
-- MEDICAL FACILITIES TABLE
-- ============================================================================
CREATE TABLE medical_facilities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    name_kana VARCHAR(255),
    type VARCHAR(20) NOT NULL CHECK (type IN ('hospital', 'clinic', 'specialist')),
    specializations TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    address JSONB NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    contact_info JSONB NOT NULL,
    booking_methods TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    api_endpoint VARCHAR(500),
    accepts_qr_checkin BOOLEAN NOT NULL DEFAULT false,
    business_hours JSONB NOT NULL DEFAULT '{}',
    holidays DATE[] NOT NULL DEFAULT ARRAY[]::DATE[],
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_booking_methods CHECK (
        booking_methods <@ ARRAY['api', 'email', 'fax', 'phone']::TEXT[]
    ),
    CONSTRAINT valid_address_structure CHECK (
        address ? 'postalCode' AND 
        address ? 'prefecture' AND 
        address ? 'city' AND 
        address ? 'street'
    ),
    CONSTRAINT valid_contact_structure CHECK (
        contact_info ? 'phone'
    ),
    CONSTRAINT valid_api_endpoint CHECK (
        api_endpoint IS NULL OR 
        api_endpoint ~ '^https?://.+'
    )
);

-- ============================================================================
-- FACILITY AVAILABILITY TABLE
-- ============================================================================
CREATE TABLE facility_availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    facility_id UUID NOT NULL REFERENCES medical_facilities(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    time_slot TIME NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT true,
    max_appointments INTEGER NOT NULL DEFAULT 1,
    current_appointments INTEGER NOT NULL DEFAULT 0,
    last_checked TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_appointment_counts CHECK (current_appointments <= max_appointments),
    CONSTRAINT unique_facility_datetime UNIQUE (facility_id, date, time_slot)
);

-- ============================================================================
-- HEALTH CHECKUP RESULTS TABLE
-- ============================================================================
CREATE TABLE health_checkup_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    checkup_date DATE NOT NULL,
    uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    original_file_url VARCHAR(1000),
    ocr_processed_at TIMESTAMP WITH TIME ZONE,
    ocr_confidence DECIMAL(3,2) NOT NULL DEFAULT 0.0,
    summary VARCHAR(120) NOT NULL,
    summary_generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    requires_follow_up BOOLEAN NOT NULL DEFAULT false,
    follow_up_urgency VARCHAR(20) CHECK (follow_up_urgency IN ('immediate', 'soon', 'routine')),
    status VARCHAR(20) NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'processing', 'processed', 'error')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_ocr_confidence CHECK (ocr_confidence >= 0.0 AND ocr_confidence <= 1.0),
    CONSTRAINT follow_up_urgency_required CHECK (
        NOT requires_follow_up OR follow_up_urgency IS NOT NULL
    ),
    CONSTRAINT valid_summary_length CHECK (char_length(summary) <= 120)
);

-- ============================================================================
-- HEALTH INDICATORS TABLE
-- ============================================================================
CREATE TABLE health_indicators (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    checkup_result_id UUID NOT NULL REFERENCES health_checkup_results(id) ON DELETE CASCADE,
    category VARCHAR(30) NOT NULL CHECK (category IN ('blood_pressure', 'glucose', 'cholesterol', 'liver', 'kidney', 'other')),
    name VARCHAR(100) NOT NULL,
    value VARCHAR(50) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    normal_range VARCHAR(100),
    is_abnormal BOOLEAN NOT NULL DEFAULT false,
    severity VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (severity IN ('normal', 'mild', 'moderate', 'severe')),
    recommended_action TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- APPOINTMENTS TABLE
-- ============================================================================
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    facility_id UUID NOT NULL REFERENCES medical_facilities(id) ON DELETE RESTRICT,
    checkup_result_id UUID NOT NULL REFERENCES health_checkup_results(id) ON DELETE CASCADE,
    scheduled_date DATE NOT NULL,
    scheduled_time TIME NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
    booking_method VARCHAR(20) NOT NULL CHECK (booking_method IN ('autopilot', 'manual')),
    confirmation_code VARCHAR(100),
    qr_code TEXT,
    requirements JSONB NOT NULL DEFAULT '{}',
    booking_attempts JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    
    CONSTRAINT future_appointment CHECK (scheduled_date >= CURRENT_DATE),
    CONSTRAINT valid_status_transitions CHECK (
        (status != 'completed' OR completed_at IS NOT NULL) AND
        (status != 'cancelled' OR cancelled_at IS NOT NULL)
    ),
    CONSTRAINT valid_requirements_structure CHECK (
        requirements IS NOT NULL
    )
);

-- ============================================================================
-- QUESTIONNAIRES TABLE
-- ============================================================================
CREATE TABLE questionnaires (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    template_version VARCHAR(20) NOT NULL DEFAULT '1.0',
    pre_filled_data JSONB NOT NULL DEFAULT '{}',
    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'submitted')),
    signature_url VARCHAR(1000),
    signed_at TIMESTAMP WITH TIME ZONE,
    submitted_at TIMESTAMP WITH TIME ZONE,
    submission_method VARCHAR(20) CHECK (submission_method IN ('qr', 'email', 'fax')),
    pdf_url VARCHAR(1000),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    CONSTRAINT signature_required_when_completed CHECK (
        status != 'completed' OR (signature_url IS NOT NULL AND signed_at IS NOT NULL)
    ),
    CONSTRAINT submitted_at_required_when_submitted CHECK (
        status != 'submitted' OR submitted_at IS NOT NULL
    ),
    CONSTRAINT unique_questionnaire_per_appointment UNIQUE (appointment_id)
);

-- ============================================================================
-- QUESTIONNAIRE ANSWERS TABLE
-- ============================================================================
CREATE TABLE questionnaire_answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    questionnaire_id UUID NOT NULL REFERENCES questionnaires(id) ON DELETE CASCADE,
    question_id VARCHAR(50) NOT NULL,
    question_text TEXT NOT NULL,
    answer_type VARCHAR(20) NOT NULL CHECK (answer_type IN ('text', 'number', 'boolean', 'date', 'choice')),
    answer JSONB NOT NULL,
    is_auto_filled BOOLEAN NOT NULL DEFAULT false,
    user_modified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    CONSTRAINT unique_question_per_questionnaire UNIQUE (questionnaire_id, question_id)
);

-- ============================================================================
-- REMINDERS TABLE
-- ============================================================================
CREATE TABLE reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('48h', '7d', '30d', 'custom')),
    scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'acknowledged', 'snoozed')),
    delivery_method VARCHAR(20) NOT NULL CHECK (delivery_method IN ('push', 'sms', 'both')),
    message JSONB NOT NULL,
    requirements_check JSONB,
    attempts JSONB NOT NULL DEFAULT '[]',
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    snoozed_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_message_structure CHECK (
        message ? 'title' AND 
        message ? 'body'
    ),
    CONSTRAINT acknowledged_at_when_acknowledged CHECK (
        status != 'acknowledged' OR acknowledged_at IS NOT NULL
    ),
    CONSTRAINT snoozed_until_when_snoozed CHECK (
        status != 'snoozed' OR snoozed_until IS NOT NULL
    )
);

-- ============================================================================
-- WORKPLACE NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE workplace_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    recipient_email VARCHAR(255),
    type VARCHAR(20) NOT NULL CHECK (type IN ('absence_notice', 'calendar_block')),
    content JSONB NOT NULL,
    ics_file_url VARCHAR(1000),
    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'failed')),
    sent_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    CONSTRAINT valid_content_structure CHECK (
        content ? 'subject' AND 
        content ? 'body' AND 
        content ? 'startTime' AND 
        content ? 'endTime' AND
        content ? 'isAllDay'
    ),
    CONSTRAINT sent_at_when_sent CHECK (
        status != 'sent' OR sent_at IS NOT NULL
    ),
    CONSTRAINT valid_recipient_email CHECK (
        recipient_email IS NULL OR 
        recipient_email ~ '^[^@]+@[^@]+\.[^@]+$'
    )
);

-- ============================================================================
-- PERFORMANCE INDEXES
-- ============================================================================

-- User queries
CREATE INDEX idx_user_phone ON users(phone_number);
CREATE INDEX idx_user_company ON users(company_id);
CREATE INDEX idx_user_employee_company ON users(employee_id, company_id);

-- Appointment queries  
CREATE INDEX idx_appointment_user_date ON appointments(user_id, scheduled_date);
CREATE INDEX idx_appointment_facility_date ON appointments(facility_id, scheduled_date);
CREATE INDEX idx_appointment_status ON appointments(status);
CREATE INDEX idx_appointment_scheduled_datetime ON appointments(scheduled_date, scheduled_time);

-- Facility search
CREATE INDEX idx_facility_location ON medical_facilities USING GIST(location);
CREATE INDEX idx_facility_active ON medical_facilities(is_active);
CREATE INDEX idx_facility_type ON medical_facilities(type);
CREATE INDEX idx_facility_specializations ON medical_facilities USING GIN(specializations);

-- Facility availability
CREATE INDEX idx_availability_facility_date ON facility_availability(facility_id, date);
CREATE INDEX idx_availability_date_available ON facility_availability(date, is_available);
CREATE INDEX idx_availability_last_checked ON facility_availability(last_checked);

-- Reminder scheduling
CREATE INDEX idx_reminder_scheduled ON reminders(scheduled_for, status);
CREATE INDEX idx_reminder_user ON reminders(user_id);
CREATE INDEX idx_reminder_appointment ON reminders(appointment_id);
CREATE INDEX idx_reminder_status ON reminders(status);

-- Health results
CREATE INDEX idx_checkup_user ON health_checkup_results(user_id);
CREATE INDEX idx_checkup_followup ON health_checkup_results(requires_follow_up);
CREATE INDEX idx_checkup_status ON health_checkup_results(status);
CREATE INDEX idx_checkup_date ON health_checkup_results(checkup_date);

-- Health indicators
CREATE INDEX idx_indicator_checkup ON health_indicators(checkup_result_id);
CREATE INDEX idx_indicator_category ON health_indicators(category);
CREATE INDEX idx_indicator_abnormal ON health_indicators(is_abnormal);
CREATE INDEX idx_indicator_severity ON health_indicators(severity);

-- Questionnaires
CREATE INDEX idx_questionnaire_appointment ON questionnaires(appointment_id);
CREATE INDEX idx_questionnaire_status ON questionnaires(status);

-- Questionnaire answers
CREATE INDEX idx_answer_questionnaire ON questionnaire_answers(questionnaire_id);
CREATE INDEX idx_answer_question ON questionnaire_answers(question_id);
CREATE INDEX idx_answer_auto_filled ON questionnaire_answers(is_auto_filled);

-- Workplace notifications
CREATE INDEX idx_workplace_notification_user ON workplace_notifications(user_id);
CREATE INDEX idx_workplace_notification_appointment ON workplace_notifications(appointment_id);
CREATE INDEX idx_workplace_notification_status ON workplace_notifications(status);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_at column
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medical_facilities_updated_at BEFORE UPDATE ON medical_facilities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_facility_availability_updated_at BEFORE UPDATE ON facility_availability FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_health_checkup_results_updated_at BEFORE UPDATE ON health_checkup_results FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_questionnaires_updated_at BEFORE UPDATE ON questionnaires FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_questionnaire_answers_updated_at BEFORE UPDATE ON questionnaire_answers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reminders_updated_at BEFORE UPDATE ON reminders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workplace_notifications_updated_at BEFORE UPDATE ON workplace_notifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE users IS 'Employee users who receive health checkup results and book appointments';
COMMENT ON TABLE medical_facilities IS 'Healthcare providers where appointments can be booked';
COMMENT ON TABLE facility_availability IS 'Real-time availability slots for medical facilities';
COMMENT ON TABLE health_checkup_results IS 'Digital representation of health examination results';
COMMENT ON TABLE health_indicators IS 'Individual health metrics extracted from checkup results';
COMMENT ON TABLE appointments IS 'Scheduled medical visits';
COMMENT ON TABLE questionnaires IS 'Pre-visit medical questionnaires';
COMMENT ON TABLE questionnaire_answers IS 'Individual answers within questionnaires';
COMMENT ON TABLE reminders IS 'Scheduled notifications for appointments';
COMMENT ON TABLE workplace_notifications IS 'Privacy-safe absence notifications for employers';

-- ============================================================================
-- INITIAL DATA SETUP
-- ============================================================================

-- Create a system user for automated processes
INSERT INTO users (
    id,
    employee_id,
    company_id,
    phone_number,
    email,
    preferred_language,
    notification_preferences,
    timezone
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'SYSTEM',
    'MICHIBIKI',
    '+819012345678',
    'system@michibiki.com',
    'ja',
    '{"push": false, "sms": false, "reminderTiming": "normal"}',
    'Asia/Tokyo'
) ON CONFLICT DO NOTHING;

-- Migration completed successfully
SELECT 'Migration 001_initial_schema.sql completed successfully' as result;