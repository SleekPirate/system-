import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { StudentsView } from "@/components/students-view";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from 'lucide-react';

export default async function StudentsPage() {
  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: students } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  // Get teacher's grades (default to all grades 1-12 if not set)
  const teacherGrades = profile?.grades && profile.grades.length > 0
    ? profile.grades
    : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  // Debug: Log to see what grades are being used
  console.log('Profile grades:', profile?.grades);
  console.log('Teacher grades being used:', teacherGrades);

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />
      
      <main className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Students</h1>
            <p className="text-muted-foreground mt-2">
              {profile?.grades && profile.grades.length > 0 
                ? `Showing grades: ${profile.grades.sort((a: number, b: number) => a - b).join(', ')}`
                : 'Showing all grades (no grades assigned to your profile)'}
            </p>
          </div>
          <Link href="/students/add">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Student
            </Button>
          </Link>
        </div>

        <StudentsView students={students || []} teacherGrades={teacherGrades} />
      </main>
    </div>
  );
}
