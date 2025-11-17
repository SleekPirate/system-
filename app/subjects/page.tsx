import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { SubjectsList } from "@/components/subjects-list";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from 'lucide-react';

export default async function SubjectsPage() {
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

  const { data: subjects } = await supabase
    .from("subjects")
    .select("*")
    .order("code", { ascending: true });

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav userName={profile?.full_name || user.email || "Admin"} />
      
      <main className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Subjects</h1>
            <p className="text-gray-600 mt-2">Manage all subjects and courses.</p>
          </div>
          <Link href="/subjects/add">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Subject
            </Button>
          </Link>
        </div>

        <SubjectsList subjects={subjects || []} />
      </main>
    </div>
  );
}
