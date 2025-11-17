import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardNav } from "@/components/dashboard-nav";
import { StatsCards } from "@/components/stats-cards";
import { RecentStudents } from "@/components/recent-students";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Fetch statistics
  const [
    { count: totalStudents },
    { count: totalSubjects },
    { count: activeStudents },
    { data: recentStudents }
  ] = await Promise.all([
    supabase.from("students").select("*", { count: "exact", head: true }),
    supabase.from("subjects").select("*", { count: "exact", head: true }),
    supabase.from("students").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("students").select("*").order("created_at", { ascending: false }).limit(5)
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav />
      
      <main className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's an overview of your student management system.</p>
        </div>

        <StatsCards 
          totalStudents={totalStudents || 0}
          activeStudents={activeStudents || 0}
          totalSubjects={totalSubjects || 0}
        />

        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Students</CardTitle>
            </CardHeader>
            <CardContent>
              <RecentStudents students={recentStudents || []} />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
