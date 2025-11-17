export interface Student {
  id: string;
  first_name: string;
  last_name: string;
  name: string; // Computed: first_name + last_name
  grade: number;
  class: 'A' | 'B' | 'C';
  // Optional fields
  admission_no?: string | null;
  email?: string | null;
  phone?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  address?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  guardian_email?: string | null;
  enrollment_date?: string | null;
  status?: string | null;
  photo_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  description: string | null;
  credits: number;
  created_at: string;
  updated_at: string;
}

export interface Mark {
  id: string;
  student_id: string;
  subject_id: string;
  exam_type: string;
  marks_obtained: number;
  total_marks: number;
  percentage: number;
  grade: string | null;
  remarks: string | null;
  exam_date: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  grades: number[];
  created_at: string;
}
