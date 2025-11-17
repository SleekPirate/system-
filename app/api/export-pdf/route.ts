import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { students, subjects, marks } = await request.json();

    // Calculate statistics
    const totalStudents = students.length;
    const totalSubjects = subjects.length;
    const totalMarks = marks.length;

    // Calculate average performance
    const averagePerformance = marks.length > 0
      ? marks.reduce((sum: number, m: any) => sum + Number(m.percentage), 0) / marks.length
      : 0;

    // Grade distribution
    const gradeDistribution = { "A+": 0, "A": 0, "B": 0, "C": 0, "D": 0, "F": 0 };
    marks.forEach((mark: any) => {
      const percentage = Number(mark.percentage);
      if (percentage >= 90) gradeDistribution["A+"]++;
      else if (percentage >= 80) gradeDistribution["A"]++;
      else if (percentage >= 70) gradeDistribution["B"]++;
      else if (percentage >= 60) gradeDistribution["C"]++;
      else if (percentage >= 50) gradeDistribution["D"]++;
      else gradeDistribution["F"]++;
    });

    // Student rankings
    const studentRankings = students.map((student: any) => {
      const studentMarks = marks.filter((m: any) => m.student?.id === student.id);
      const average = studentMarks.length > 0
        ? studentMarks.reduce((sum: number, m: any) => sum + Number(m.percentage), 0) / studentMarks.length
        : 0;
      
      return {
        name: student.name,
        admissionNo: student.admission_no,
        average: Number(average.toFixed(2)),
      };
    }).sort((a: any, b: any) => b.average - a.average);

    // Generate HTML for PDF
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Academic Performance Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #3b82f6; padding-bottom: 20px; }
            .header h1 { color: #1e40af; font-size: 32px; margin-bottom: 10px; }
            .header p { color: #6b7280; font-size: 14px; }
            .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 40px; }
            .stat-card { background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; }
            .stat-card .label { color: #6b7280; font-size: 12px; text-transform: uppercase; margin-bottom: 8px; }
            .stat-card .value { color: #1f2937; font-size: 28px; font-weight: bold; }
            .section { margin-bottom: 40px; }
            .section h2 { color: #1e40af; font-size: 20px; margin-bottom: 20px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #3b82f6; color: white; padding: 12px; text-align: left; font-size: 14px; }
            td { padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; }
            tr:hover { background: #f9fafb; }
            .grade-dist { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
            .grade-item { background: #f9fafb; padding: 15px; border-radius: 6px; border-left: 4px solid #3b82f6; }
            .grade-item .grade { font-size: 18px; font-weight: bold; color: #1f2937; margin-bottom: 5px; }
            .grade-item .count { color: #6b7280; font-size: 14px; }
            .footer { margin-top: 60px; text-align: center; color: #9ca3af; font-size: 12px; border-top: 2px solid #e5e7eb; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Academic Performance Report</h1>
            <p>Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          <div class="stats">
            <div class="stat-card">
              <div class="label">Total Students</div>
              <div class="value">${totalStudents}</div>
            </div>
            <div class="stat-card">
              <div class="label">Total Subjects</div>
              <div class="value">${totalSubjects}</div>
            </div>
            <div class="stat-card">
              <div class="label">Total Assessments</div>
              <div class="value">${totalMarks}</div>
            </div>
            <div class="stat-card">
              <div class="label">Average Performance</div>
              <div class="value">${averagePerformance.toFixed(1)}%</div>
            </div>
          </div>

          <div class="section">
            <h2>Grade Distribution</h2>
            <div class="grade-dist">
              ${Object.entries(gradeDistribution).map(([grade, count]) => `
                <div class="grade-item">
                  <div class="grade">${grade}</div>
                  <div class="count">${count} students</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="section">
            <h2>Student Rankings</h2>
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student Name</th>
                  <th>Admission No</th>
                  <th style="text-align: right;">Average</th>
                </tr>
              </thead>
              <tbody>
                ${studentRankings.slice(0, 20).map((student: any, index: number) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>${student.name}</td>
                    <td>${student.admissionNo}</td>
                    <td style="text-align: right; font-weight: bold;">${student.average}%</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="footer">
            <p>Student Management System - Confidential Academic Report</p>
            <p>This report contains sensitive academic information and should be handled accordingly.</p>
          </div>
        </body>
      </html>
    `;

    // In a production environment, you would use a PDF generation library
    // For now, we'll return HTML that can be printed as PDF
    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html",
        "Content-Disposition": `attachment; filename="academic-report-${new Date().toISOString().split('T')[0]}.html"`,
      },
    });
  } catch (error) {
    console.error("[v0] PDF export error:", error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  }
}
