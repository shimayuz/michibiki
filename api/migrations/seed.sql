-- MICHIBIKI Healthcare System Seed Data
-- File: seed.sql
-- Created: 2025-09-06
-- Description: Sample medical facilities and test data

-- Clear existing seed data (for re-running)
DELETE FROM facility_availability WHERE facility_id IN (
    SELECT id FROM medical_facilities WHERE name LIKE '%Sample%' OR name LIKE '%Test%'
);
DELETE FROM medical_facilities WHERE name LIKE '%Sample%' OR name LIKE '%Test%';

-- ============================================================================
-- SAMPLE MEDICAL FACILITIES
-- ============================================================================

-- Tokyo General Hospital
INSERT INTO medical_facilities (
    id,
    name,
    name_kana,
    type,
    specializations,
    address,
    location,
    contact_info,
    booking_methods,
    api_endpoint,
    accepts_qr_checkin,
    business_hours,
    holidays,
    is_active
) VALUES (
    'f1e1d1c1-b1a1-9181-7171-616151414131',
    '東京総合病院',
    'トウキョウソウゴウビョウイン',
    'hospital',
    ARRAY['internal_medicine', 'cardiology', 'oncology', 'surgery', 'emergency'],
    '{
        "postalCode": "100-0001",
        "prefecture": "東京都",
        "city": "千代田区",
        "street": "千代田1-1-1",
        "building": "東京総合病院ビル"
    }',
    ST_GeogFromText('POINT(139.7673068 35.6809591)'),
    '{
        "phone": "+81-3-1234-5678",
        "fax": "+81-3-1234-5679",
        "email": "info@tokyo-general.jp",
        "bookingEmail": "appointments@tokyo-general.jp"
    }',
    ARRAY['api', 'email', 'phone'],
    'https://api.tokyo-general.jp/appointments',
    true,
    '{
        "monday": {"open": "08:00", "close": "17:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "tuesday": {"open": "08:00", "close": "17:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "wednesday": {"open": "08:00", "close": "17:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "thursday": {"open": "08:00", "close": "17:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "friday": {"open": "08:00", "close": "17:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "saturday": {"open": "08:00", "close": "12:00"}
    }',
    ARRAY['2025-01-01', '2025-01-02', '2025-01-03', '2025-12-29', '2025-12-30', '2025-12-31']::DATE[],
    true
);

-- Shibuya Heart Clinic
INSERT INTO medical_facilities (
    id,
    name,
    name_kana,
    type,
    specializations,
    address,
    location,
    contact_info,
    booking_methods,
    accepts_qr_checkin,
    business_hours,
    holidays,
    is_active
) VALUES (
    'f2e2d2c2-b2a2-9282-7272-626252424232',
    '渋谷ハートクリニック',
    'シブヤハートクリニック',
    'clinic',
    ARRAY['cardiology', 'internal_medicine'],
    '{
        "postalCode": "150-0002",
        "prefecture": "東京都",
        "city": "渋谷区",
        "street": "渋谷2-2-2",
        "building": "渋谷メディカルビル3F"
    }',
    ST_GeogFromText('POINT(139.7016358 35.6598003)'),
    '{
        "phone": "+81-3-2345-6789",
        "email": "contact@shibuya-heart.jp",
        "bookingEmail": "booking@shibuya-heart.jp"
    }',
    ARRAY['email', 'phone', 'fax'],
    false,
    '{
        "monday": {"open": "09:00", "close": "18:00", "breaks": [{"start": "12:30", "end": "14:00"}]},
        "tuesday": {"open": "09:00", "close": "18:00", "breaks": [{"start": "12:30", "end": "14:00"}]},
        "wednesday": {"open": "09:00", "close": "18:00", "breaks": [{"start": "12:30", "end": "14:00"}]},
        "thursday": {"open": "09:00", "close": "18:00", "breaks": [{"start": "12:30", "end": "14:00"}]},
        "friday": {"open": "09:00", "close": "18:00", "breaks": [{"start": "12:30", "end": "14:00"}]},
        "saturday": {"open": "09:00", "close": "13:00"}
    }',
    ARRAY['2025-01-01', '2025-01-02', '2025-01-03', '2025-08-13', '2025-08-14', '2025-08-15']::DATE[],
    true
);

-- Shinjuku Diabetes Specialist Center
INSERT INTO medical_facilities (
    id,
    name,
    name_kana,
    type,
    specializations,
    address,
    location,
    contact_info,
    booking_methods,
    api_endpoint,
    accepts_qr_checkin,
    business_hours,
    holidays,
    is_active
) VALUES (
    'f3e3d3c3-b3a3-9383-7373-636353434333',
    '新宿糖尿病専門センター',
    'シンジュクトウニョウビョウセンモンセンター',
    'specialist',
    ARRAY['endocrinology', 'diabetes', 'internal_medicine'],
    '{
        "postalCode": "160-0022",
        "prefecture": "東京都",
        "city": "新宿区",
        "street": "新宿3-3-3",
        "building": "新宿専門医療ビル5F"
    }',
    ST_GeogFromText('POINT(139.7005713 35.6897067)'),
    '{
        "phone": "+81-3-3456-7890",
        "email": "info@shinjuku-diabetes.jp",
        "bookingEmail": "reserve@shinjuku-diabetes.jp"
    }',
    ARRAY['api', 'email'],
    'https://api.shinjuku-diabetes.jp/v1/bookings',
    true,
    '{
        "monday": {"open": "08:30", "close": "17:30", "breaks": [{"start": "12:00", "end": "13:30"}]},
        "tuesday": {"open": "08:30", "close": "17:30", "breaks": [{"start": "12:00", "end": "13:30"}]},
        "wednesday": {"open": "08:30", "close": "17:30", "breaks": [{"start": "12:00", "end": "13:30"}]},
        "thursday": {"open": "08:30", "close": "17:30", "breaks": [{"start": "12:00", "end": "13:30"}]},
        "friday": {"open": "08:30", "close": "17:30", "breaks": [{"start": "12:00", "end": "13:30"}]}
    }',
    ARRAY['2025-01-01', '2025-01-02', '2025-01-03', '2025-04-29', '2025-05-03', '2025-05-04', '2025-05-05']::DATE[],
    true
);

-- Harajuku Family Clinic
INSERT INTO medical_facilities (
    id,
    name,
    name_kana,
    type,
    specializations,
    address,
    location,
    contact_info,
    booking_methods,
    accepts_qr_checkin,
    business_hours,
    holidays,
    is_active
) VALUES (
    'f4e4d4c4-b4a4-9484-7474-646454444434',
    '原宿ファミリークリニック',
    'ハラジュクファミリークリニック',
    'clinic',
    ARRAY['family_medicine', 'pediatrics', 'internal_medicine'],
    '{
        "postalCode": "150-0001",
        "prefecture": "東京都",
        "city": "渋谷区",
        "street": "神宮前4-4-4",
        "building": "原宿メディカルプラザ2F"
    }',
    ST_GeogFromText('POINT(139.7025358 35.6702003)'),
    '{
        "phone": "+81-3-4567-8901",
        "fax": "+81-3-4567-8902",
        "email": "reception@harajuku-family.jp"
    }',
    ARRAY['phone', 'fax'],
    false,
    '{
        "monday": {"open": "09:00", "close": "19:00", "breaks": [{"start": "13:00", "end": "15:00"}]},
        "tuesday": {"open": "09:00", "close": "19:00", "breaks": [{"start": "13:00", "end": "15:00"}]},
        "wednesday": {"open": "09:00", "close": "19:00", "breaks": [{"start": "13:00", "end": "15:00"}]},
        "thursday": {"open": "09:00", "close": "19:00", "breaks": [{"start": "13:00", "end": "15:00"}]},
        "friday": {"open": "09:00", "close": "19:00", "breaks": [{"start": "13:00", "end": "15:00"}]},
        "saturday": {"open": "09:00", "close": "14:00"}
    }',
    ARRAY['2025-01-01', '2025-01-02', '2025-01-03', '2025-07-21', '2025-09-15', '2025-09-23']::DATE[],
    true
);

-- Akasaka Preventive Medicine Center
INSERT INTO medical_facilities (
    id,
    name,
    name_kana,
    type,
    specializations,
    address,
    location,
    contact_info,
    booking_methods,
    api_endpoint,
    accepts_qr_checkin,
    business_hours,
    holidays,
    is_active
) VALUES (
    'f5e5d5c5-b5a5-9585-7575-656555454535',
    '赤坂予防医学センター',
    'アカサカヨボウイガクセンター',
    'hospital',
    ARRAY['preventive_medicine', 'health_checkup', 'internal_medicine', 'radiology'],
    '{
        "postalCode": "107-0052",
        "prefecture": "東京都",
        "city": "港区",
        "street": "赤坂5-5-5",
        "building": "赤坂予防医学ビル"
    }',
    ST_GeogFromText('POINT(139.7368068 35.6735591)'),
    '{
        "phone": "+81-3-5678-9012",
        "email": "info@akasaka-preventive.jp",
        "bookingEmail": "checkup@akasaka-preventive.jp"
    }',
    ARRAY['api', 'email', 'phone'],
    'https://api.akasaka-preventive.jp/booking',
    true,
    '{
        "monday": {"open": "08:00", "close": "16:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "tuesday": {"open": "08:00", "close": "16:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "wednesday": {"open": "08:00", "close": "16:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "thursday": {"open": "08:00", "close": "16:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "friday": {"open": "08:00", "close": "16:00", "breaks": [{"start": "12:00", "end": "13:00"}]},
        "saturday": {"open": "08:00", "close": "12:00"}
    }',
    ARRAY['2025-01-01', '2025-01-02', '2025-01-03', '2025-11-03', '2025-11-23', '2025-12-23']::DATE[],
    true
);

-- ============================================================================
-- FACILITY AVAILABILITY (Sample for next 30 days)
-- ============================================================================

-- Generate availability slots for Tokyo General Hospital
INSERT INTO facility_availability (facility_id, date, time_slot, is_available, max_appointments, current_appointments)
SELECT 
    'f1e1d1c1-b1a1-9181-7171-616151414131'::UUID,
    generate_series(
        CURRENT_DATE + INTERVAL '1 day',
        CURRENT_DATE + INTERVAL '30 days',
        '1 day'::INTERVAL
    )::DATE as date,
    time_slot::TIME,
    true as is_available,
    5 as max_appointments,
    floor(random() * 3)::INTEGER as current_appointments
FROM generate_series('08:00'::TIME, '16:00'::TIME, '30 minutes'::INTERVAL) as time_slot
WHERE EXTRACT(DOW FROM generate_series(
    CURRENT_DATE + INTERVAL '1 day',
    CURRENT_DATE + INTERVAL '30 days',
    '1 day'::INTERVAL
)) BETWEEN 1 AND 6  -- Monday to Saturday
AND time_slot NOT BETWEEN '12:00'::TIME AND '13:00'::TIME; -- Excluding lunch break

-- Generate availability slots for Shibuya Heart Clinic
INSERT INTO facility_availability (facility_id, date, time_slot, is_available, max_appointments, current_appointments)
SELECT 
    'f2e2d2c2-b2a2-9282-7272-626252424232'::UUID,
    generate_series(
        CURRENT_DATE + INTERVAL '1 day',
        CURRENT_DATE + INTERVAL '30 days',
        '1 day'::INTERVAL
    )::DATE as date,
    time_slot::TIME,
    true as is_available,
    3 as max_appointments,
    floor(random() * 2)::INTEGER as current_appointments
FROM generate_series('09:00'::TIME, '18:00'::TIME, '30 minutes'::INTERVAL) as time_slot
WHERE EXTRACT(DOW FROM generate_series(
    CURRENT_DATE + INTERVAL '1 day',
    CURRENT_DATE + INTERVAL '30 days',
    '1 day'::INTERVAL
)) BETWEEN 1 AND 6  -- Monday to Saturday
AND time_slot NOT BETWEEN '12:30'::TIME AND '14:00'::TIME; -- Excluding lunch break

-- Generate availability slots for Shinjuku Diabetes Specialist Center (weekdays only)
INSERT INTO facility_availability (facility_id, date, time_slot, is_available, max_appointments, current_appointments)
SELECT 
    'f3e3d3c3-b3a3-9383-7373-636353434333'::UUID,
    generate_series(
        CURRENT_DATE + INTERVAL '1 day',
        CURRENT_DATE + INTERVAL '30 days',
        '1 day'::INTERVAL
    )::DATE as date,
    time_slot::TIME,
    true as is_available,
    2 as max_appointments,
    floor(random() * 2)::INTEGER as current_appointments
FROM generate_series('08:30'::TIME, '17:30'::TIME, '30 minutes'::INTERVAL) as time_slot
WHERE EXTRACT(DOW FROM generate_series(
    CURRENT_DATE + INTERVAL '1 day',
    CURRENT_DATE + INTERVAL '30 days',
    '1 day'::INTERVAL
)) BETWEEN 1 AND 5  -- Monday to Friday only
AND time_slot NOT BETWEEN '12:00'::TIME AND '13:30'::TIME; -- Excluding lunch break

-- ============================================================================
-- SAMPLE TEST USERS (for development/testing)
-- ============================================================================

-- Test Employee 1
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
    'u1e1d1c1-b1a1-9181-7171-616151414141',
    'EMP001',
    'TESTCORP',
    '+819012345001',
    'employee1@testcorp.jp',
    'ja',
    '{"push": true, "sms": true, "reminderTiming": "normal"}',
    'Asia/Tokyo'
) ON CONFLICT (employee_id, company_id) DO NOTHING;

-- Test Employee 2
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
    'u2e2d2c2-b2a2-9282-7272-626252424242',
    'EMP002',
    'TESTCORP',
    '+819012345002',
    'employee2@testcorp.jp',
    'en',
    '{"push": true, "sms": false, "reminderTiming": "gentle"}',
    'Asia/Tokyo'
) ON CONFLICT (employee_id, company_id) DO NOTHING;

-- Test Employee 3 (with health checkup result)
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
    'u3e3d3c3-b3a3-9383-7373-636353434343',
    'EMP003',
    'TESTCORP',
    '+819012345003',
    'employee3@testcorp.jp',
    'ja',
    '{"push": true, "sms": true, "reminderTiming": "aggressive"}',
    'Asia/Tokyo'
) ON CONFLICT (employee_id, company_id) DO NOTHING;

-- ============================================================================
-- SAMPLE HEALTH CHECKUP RESULTS
-- ============================================================================

INSERT INTO health_checkup_results (
    id,
    user_id,
    checkup_date,
    uploaded_at,
    ocr_confidence,
    summary,
    summary_generated_at,
    requires_follow_up,
    follow_up_urgency,
    status
) VALUES (
    'h1e1d1c1-b1a1-9181-7171-616151414151',
    'u3e3d3c3-b3a3-9383-7373-636353434343',
    CURRENT_DATE - INTERVAL '7 days',
    NOW() - INTERVAL '6 days',
    0.95,
    '血圧がやや高めです。コレステロール値も基準値を超えています。専門医での再検査をお勧めします。',
    NOW() - INTERVAL '6 days',
    true,
    'soon',
    'processed'
);

-- Sample health indicators for the checkup result
INSERT INTO health_indicators (
    checkup_result_id,
    category,
    name,
    value,
    unit,
    normal_range,
    is_abnormal,
    severity,
    recommended_action
) VALUES
(
    'h1e1d1c1-b1a1-9181-7171-616151414151',
    'blood_pressure',
    '収縮期血圧',
    '145',
    'mmHg',
    '120以下',
    true,
    'mild',
    '生活習慣の改善と継続的な監視が必要です'
),
(
    'h1e1d1c1-b1a1-9181-7171-616151414151',
    'blood_pressure',
    '拡張期血圧',
    '90',
    'mmHg',
    '80以下',
    true,
    'mild',
    '減塩とストレス管理をお勧めします'
),
(
    'h1e1d1c1-b1a1-9181-7171-616151414151',
    'cholesterol',
    '総コレステロール',
    '245',
    'mg/dL',
    '120-199',
    true,
    'moderate',
    '食事療法と運動療法、必要に応じて薬物療法'
),
(
    'h1e1d1c1-b1a1-9181-7171-616151414151',
    'glucose',
    '空腹時血糖',
    '105',
    'mg/dL',
    '70-99',
    true,
    'mild',
    '定期的な血糖値監視をお勧めします'
);

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Count records to verify seed data
SELECT 
    'medical_facilities' as table_name,
    COUNT(*) as record_count
FROM medical_facilities
WHERE is_active = true

UNION ALL

SELECT 
    'facility_availability' as table_name,
    COUNT(*) as record_count
FROM facility_availability
WHERE is_available = true

UNION ALL

SELECT 
    'users' as table_name,
    COUNT(*) as record_count
FROM users
WHERE company_id = 'TESTCORP'

UNION ALL

SELECT 
    'health_checkup_results' as table_name,
    COUNT(*) as record_count
FROM health_checkup_results

UNION ALL

SELECT 
    'health_indicators' as table_name,
    COUNT(*) as record_count
FROM health_indicators;

-- Display facility locations for verification
SELECT 
    name,
    type,
    address->>'city' as city,
    ST_X(location::geometry) as longitude,
    ST_Y(location::geometry) as latitude,
    array_length(specializations, 1) as specialty_count,
    array_length(booking_methods, 1) as booking_method_count
FROM medical_facilities
WHERE is_active = true
ORDER BY name;

-- Success message
SELECT 'Seed data loaded successfully! 🌱' as result;