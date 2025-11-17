import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { AddMarksForm } from "@/components/add-marks-form";

export default async function AddMarksPage() {
  const supabase = await createClient();

  const [{ data: students }, { data: subjects }] = await Promise.all([
    supabase.from("students").select("*").eq("status", "active").order("name"),
    supabase.from("subjects").select("*").order("name")
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav userName="Admin" />
      
      <main className="container mx-auto p-6 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add Marks</h1>
          <p className="text-gray-600 mt-2">Record student marks for exams and assessments.</p>
        </div>

        <AddMarksForm 
          userId={null} 
          students={students || []} 
          subjects={subjects || []} 
        />
      </main>
    </div>
  );
}
