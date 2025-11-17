import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { AddStudentForm } from "@/components/add-student-form";

export default async function AddStudentPage() {
  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    redirect("/auth/login");
  }

  // Get teacher's grades
  const { data: profile } = await supabase
    .from("profiles")
    .select("grades")
    .eq("id", user.id)
    .single();

  const teacherGrades = profile?.grades && profile.grades.length > 0
    ? profile.grades
    : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  // Get all subjects
  const { data: subjects } = await supabase
    .from("subjects")
    .select("*")
    .order("name");

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />
      
      <main className="container mx-auto p-6 max-w-3xl">
        <AddStudentForm 
          teacherGrades={teacherGrades}
          subjects={subjects || []}
        />
      </main>
    </div>
  );
}
