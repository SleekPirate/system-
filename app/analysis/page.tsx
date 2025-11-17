import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";
import { AnalyticsCharts } from "@/components/analytics-charts";
import { PerformanceTable } from "@/components/performance-table";
import { PDFExportButton } from "@/components/pdf-export-button";

export default async function AnalysisPage() {
  const supabase = await createClient();

  // Fetch all data for analysis
  const [
    { data: students },
    { data: subjects },
    { data: marks }
  ] = await Promise.all([
    supabase.from("students").select("*").eq("status", "active"),
    supabase.from("subjects").select("*"),
    supabase.from("marks").select(`
      *,
      student:students(id, name, admission_no),
      subject:subjects(id, name, code)
    `)
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav userName="Admin" />
      
      <main className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
            <p className="text-gray-600 mt-2">Comprehensive analysis of academic performance.</p>
          </div>
          <PDFExportButton 
            students={students || []} 
            subjects={subjects || []} 
            marks={marks || []} 
          />
        </div>

        <AnalyticsCharts 
          students={students || []} 
          subjects={subjects || []} 
          marks={marks || []} 
        />

        <div className="mt-8">
          <PerformanceTable 
            students={students || []} 
            marks={marks || []} 
          />
        </div>
      </main>
    </div>
  );
}
