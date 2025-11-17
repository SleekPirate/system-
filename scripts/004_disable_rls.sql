-- Update RLS policies to allow anonymous access for testing

-- Drop existing authenticated-only policies
DROP POLICY IF EXISTS "students_select_authenticated" ON public.students;
DROP POLICY IF EXISTS "students_insert_authenticated" ON public.students;
DROP POLICY IF EXISTS "students_update_authenticated" ON public.students;
DROP POLICY IF EXISTS "students_delete_authenticated" ON public.students;

DROP POLICY IF EXISTS "subjects_select_authenticated" ON public.subjects;
DROP POLICY IF EXISTS "subjects_insert_authenticated" ON public.subjects;
DROP POLICY IF EXISTS "subjects_update_authenticated" ON public.subjects;
DROP POLICY IF EXISTS "subjects_delete_authenticated" ON public.subjects;

DROP POLICY IF EXISTS "marks_select_authenticated" ON public.marks;
DROP POLICY IF EXISTS "marks_insert_authenticated" ON public.marks;
DROP POLICY IF EXISTS "marks_update_authenticated" ON public.marks;
DROP POLICY IF EXISTS "marks_delete_authenticated" ON public.marks;

-- Create new permissive policies for anonymous access
CREATE POLICY "students_select_all" ON public.students FOR SELECT USING (true);
CREATE POLICY "students_insert_all" ON public.students FOR INSERT WITH CHECK (true);
CREATE POLICY "students_update_all" ON public.students FOR UPDATE USING (true);
CREATE POLICY "students_delete_all" ON public.students FOR DELETE USING (true);

CREATE POLICY "subjects_select_all" ON public.subjects FOR SELECT USING (true);
CREATE POLICY "subjects_insert_all" ON public.subjects FOR INSERT WITH CHECK (true);
CREATE POLICY "subjects_update_all" ON public.subjects FOR UPDATE USING (true);
CREATE POLICY "subjects_delete_all" ON public.subjects FOR DELETE USING (true);

CREATE POLICY "marks_select_all" ON public.marks FOR SELECT USING (true);
CREATE POLICY "marks_insert_all" ON public.marks FOR INSERT WITH CHECK (true);
CREATE POLICY "marks_update_all" ON public.marks FOR UPDATE USING (true);
CREATE POLICY "marks_delete_all" ON public.marks FOR DELETE USING (true);
