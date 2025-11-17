-- Add grades column to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS grades TEXT[] DEFAULT '{}';

-- Add grade column to students table
ALTER TABLE students ADD COLUMN IF NOT EXISTS grade INTEGER;

-- Create index for faster grade queries
CREATE INDEX IF NOT EXISTS idx_students_grade ON students(grade);

-- Update existing students with sample grades (optional - for testing)
-- UPDATE students SET grade = (FLOOR(RANDOM() * 12) + 1) WHERE grade IS NULL;

-- Update the handle_new_user function to include grades
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_grades INTEGER[];
BEGIN
  -- Extract grades array from metadata
  -- Check if grades exists in metadata
  IF NEW.raw_user_meta_data ? 'grades' THEN
    -- Convert JSON array to PostgreSQL INTEGER array
    SELECT ARRAY(
      SELECT jsonb_array_elements_text(NEW.raw_user_meta_data->'grades')::INTEGER
    ) INTO user_grades;
  ELSE
    user_grades := ARRAY[]::INTEGER[];
  END IF;

  -- Insert or update profile
  INSERT INTO public.profiles (id, email, full_name, role, grades)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'teacher'),
    user_grades
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    grades = EXCLUDED.grades;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
