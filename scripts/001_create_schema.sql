-- Create profiles table for admin users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null default 'admin',
  created_at timestamp with time zone default now()
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles policies
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

-- Create students table
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  admission_no text unique not null,
  name text not null,
  email text unique not null,
  phone text,
  date_of_birth date not null,
  gender text not null,
  address text,
  guardian_name text not null,
  guardian_phone text not null,
  guardian_email text,
  enrollment_date date not null default current_date,
  status text not null default 'active',
  photo_url text,
  created_by uuid references auth.users(id),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS on students
alter table public.students enable row level security;

-- Students policies - only authenticated users can access
create policy "students_select_authenticated"
  on public.students for select
  using (auth.role() = 'authenticated');

create policy "students_insert_authenticated"
  on public.students for insert
  with check (auth.role() = 'authenticated');

create policy "students_update_authenticated"
  on public.students for update
  using (auth.role() = 'authenticated');

create policy "students_delete_authenticated"
  on public.students for delete
  using (auth.role() = 'authenticated');

-- Create subjects table
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text,
  credits integer not null default 3,
  created_by uuid references auth.users(id),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS on subjects
alter table public.subjects enable row level security;

-- Subjects policies
create policy "subjects_select_authenticated"
  on public.subjects for select
  using (auth.role() = 'authenticated');

create policy "subjects_insert_authenticated"
  on public.subjects for insert
  with check (auth.role() = 'authenticated');

create policy "subjects_update_authenticated"
  on public.subjects for update
  using (auth.role() = 'authenticated');

create policy "subjects_delete_authenticated"
  on public.subjects for delete
  using (auth.role() = 'authenticated');

-- Create marks table
create table if not exists public.marks (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade not null,
  subject_id uuid references public.subjects(id) on delete cascade not null,
  exam_type text not null,
  marks_obtained numeric(5,2) not null,
  total_marks numeric(5,2) not null,
  percentage numeric(5,2) generated always as ((marks_obtained / total_marks) * 100) stored,
  grade text,
  remarks text,
  exam_date date not null,
  created_by uuid references auth.users(id),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  constraint valid_marks check (marks_obtained >= 0 and marks_obtained <= total_marks),
  unique(student_id, subject_id, exam_type, exam_date)
);

-- Enable RLS on marks
alter table public.marks enable row level security;

-- Marks policies
create policy "marks_select_authenticated"
  on public.marks for select
  using (auth.role() = 'authenticated');

create policy "marks_insert_authenticated"
  on public.marks for insert
  with check (auth.role() = 'authenticated');

create policy "marks_update_authenticated"
  on public.marks for update
  using (auth.role() = 'authenticated');

create policy "marks_delete_authenticated"
  on public.marks for delete
  using (auth.role() = 'authenticated');

-- Create indexes for better performance
create index if not exists idx_students_admission_no on public.students(admission_no);
create index if not exists idx_students_status on public.students(status);
create index if not exists idx_marks_student_id on public.marks(student_id);
create index if not exists idx_marks_subject_id on public.marks(subject_id);
create index if not exists idx_marks_exam_type on public.marks(exam_type);

-- Create trigger function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at
create trigger update_students_updated_at
  before update on public.students
  for each row
  execute function update_updated_at_column();

create trigger update_subjects_updated_at
  before update on public.subjects
  for each row
  execute function update_updated_at_column();

create trigger update_marks_updated_at
  before update on public.marks
  for each row
  execute function update_updated_at_column();
