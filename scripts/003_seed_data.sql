-- Insert sample subjects
insert into public.subjects (code, name, description, credits) values
  ('MATH101', 'Mathematics', 'Basic Mathematics and Algebra', 4),
  ('PHY101', 'Physics', 'Fundamental Physics Concepts', 4),
  ('CHEM101', 'Chemistry', 'General Chemistry', 4),
  ('ENG101', 'English', 'English Language and Literature', 3),
  ('CS101', 'Computer Science', 'Introduction to Programming', 4),
  ('BIO101', 'Biology', 'Basic Biology Concepts', 3)
on conflict (code) do nothing;
