-- Municipal Complaint Management System (Project 3 - Persistence Phase)

-- Users
CREATE TABLE IF NOT EXISTS users (
  user_id SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  mobile_number VARCHAR(10) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'citizen'
    CHECK (role IN ('citizen', 'admin', 'department_officer')),
  address TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Complaints
-- Timeline stored as JSONB to preserve order and allow simple append.
CREATE TABLE IF NOT EXISTS complaints (
  complaint_id SERIAL PRIMARY KEY,
  reference_number VARCHAR(32) UNIQUE NOT NULL,
  citizen_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,

  complaint_category VARCHAR(80) NOT NULL,
  location_address TEXT NOT NULL,
  landmark TEXT,
  pincode VARCHAR(6) NOT NULL,
  complaint_description TEXT NOT NULL,
  priority_level VARCHAR(10) NOT NULL
    CHECK (priority_level IN ('Low', 'Medium', 'High')),

  status VARCHAR(20) NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'In-Progress', 'Resolved', 'Rejected')),

  department VARCHAR(120) NOT NULL,
  assigned_officer_id INTEGER REFERENCES users(user_id) ON DELETE SET NULL,

  photo_url TEXT,

  timeline JSONB NOT NULL DEFAULT '[]'::jsonb,

  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_complaints_citizen_id ON complaints(citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_reference_number ON complaints(reference_number);
CREATE INDEX IF NOT EXISTS idx_complaints_department ON complaints(department);

-- Reference generator
-- Stored as a year-based sequence using current year prefix. We implement by:
--  - ensuring reference_number uniqueness
--  - generating reference_number in application with a separate sequence.
-- If you want strict server-side generation, use the function approach.

CREATE SEQUENCE IF NOT EXISTS complaint_reference_seq;

