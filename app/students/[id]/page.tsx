import { notFound } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { StudentProfile } from "@/components/student-profile";

interface StudentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function StudentDetailPage({ params }: StudentDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .single();

  if (!student) {
    notFound();
  }

  const { data: marks } = await supabase
    .from("marks")
    .select(`
      *,
      subject:subjects(*)
    `)
    .eq("student_id", id)
    .order("exam_date", { ascending: false });

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav userName="Admin" />
      
      <main className="container mx-auto p-6">
        <StudentProfile student={student} marks={marks || []} />
      </main>
    </div>
  );
}
