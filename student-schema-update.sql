-- ============================================
-- SIMPLIFIED STUDENT SCHEMA UPDATE
-- ============================================

-- Add new required fields to students table
ALTER TABLE students ADD COLUMN IF NOT EXISTS class VARCHAR(1) CHECK (class IN ('A', 'B', 'C'));
ALTER TABLE students ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS last_name TEXT;

-- Make existing optional fields nullable
ALTER TABLE students ALTER COLUMN admission_no DROP NOT NULL;
ALTER TABLE students ALTER COLUMN email DROP NOT NULL;
ALTER TABLE students ALTER COLUMN date_of_birth DROP NOT NULL;
ALTER TABLE students ALTER COLUMN gender DROP NOT NULL;
ALTER TABLE students ALTER COLUMN guardian_name DROP NOT NULL;
ALTER TABLE students ALTER COLUMN guardian_phone DROP NOT NULL;
ALTER TABLE students ALTER COLUMN enrollment_date DROP NOT NULL;
ALTER TABLE students ALTER COLUMN status DROP NOT NULL;

-- Create student_subjects junction table
CREATE TABLE IF NOT EXISTS student_subjects (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, subject_id)
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_student_subjects_student ON student_subjects(student_id);
CREATE INDEX IF NOT EXISTS idx_student_subjects_subject ON student_subjects(subject_id);

-- Enable RLS on student_subjects
ALTER TABLE student_subjects ENABLE ROW LEVEL SECURITY;

-- RLS policies for student_subjects
CREATE POLICY "Authenticated users can view student_subjects" ON student_subjects
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert student_subjects" ON student_subjects
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can delete student_subjects" ON student_subjects
  FOR DELETE TO authenticated USING (true);
