import { redirect } from 'next/navigation';
import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { MarksList } from "@/components/marks-list";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from 'lucide-react';

export default async function MarksPage() {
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

  const { data: marks } = await supabase
    .from("marks")
    .select(`
      *,
      student:students(id, name, admission_no),
      subject:subjects(id, name, code)
    `)
    .order("exam_date", { ascending: false });

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav userName={profile?.full_name || user.email || "Admin"} />
      
      <main className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Marks Management</h1>
            <p className="text-gray-600 mt-2">View and manage student marks and grades.</p>
          </div>
          <Link href="/marks/add">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Marks
            </Button>
          </Link>
        </div>

        <MarksList marks={marks || []} />
      </main>
    </div>
  );
}
