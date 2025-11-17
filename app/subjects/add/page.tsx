import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { AddSubjectForm } from "@/components/add-subject-form";

export default async function AddSubjectPage() {
  const supabase = await createClient();


  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav userName="Admin" />
      
      <main className="container mx-auto p-6 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Subject</h1>
          <p className="text-gray-600 mt-2">Fill in the subject information below.</p>
        </div>

        <AddSubjectForm userId={null} />
      </main>
    </div>
  );
}
