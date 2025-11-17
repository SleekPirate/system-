"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Student } from "@/lib/types";

interface AnalyticsChartsProps {
  students: Student[];
  subjects: any[];
  marks: any[];
}

export function AnalyticsCharts({ students, subjects, marks }: AnalyticsChartsProps) {
  // Prepare data for subject performance chart
  const subjectPerformanceData = subjects.map((subject) => {
    const subjectMarks = marks.filter((m) => m.subject?.id === subject.id);
    const average = subjectMarks.length > 0
      ? subjectMarks.reduce((sum, m) => sum + Number(m.percentage), 0) / subjectMarks.length
      : 0;
    
    return {
      name: subject.code,
      average: Number(average.toFixed(2)),
      students: subjectMarks.length,
    };
  });

  // Prepare data for grade distribution
  const gradeDistribution = [
    { name: "A+ (90-100)", value: 0, color: "#10b981" },
    { name: "A (80-89)", value: 0, color: "#3b82f6" },
    { name: "B (70-79)", value: 0, color: "#f59e0b" },
    { name: "C (60-69)", value: 0, color: "#f97316" },
    { name: "D (50-59)", value: 0, color: "#ef4444" },
    { name: "F (<50)", value: 0, color: "#991b1b" },
  ];

  marks.forEach((mark) => {
    const percentage = Number(mark.percentage);
    if (percentage >= 90) gradeDistribution[0].value++;
    else if (percentage >= 80) gradeDistribution[1].value++;
    else if (percentage >= 70) gradeDistribution[2].value++;
    else if (percentage >= 60) gradeDistribution[3].value++;
    else if (percentage >= 50) gradeDistribution[4].value++;
    else gradeDistribution[5].value++;
  });

  // Prepare data for student performance trend (top 5 students)
  const studentPerformance = students.slice(0, 5).map((student) => {
    const studentMarks = marks.filter((m) => m.student?.id === student.id);
    const average = studentMarks.length > 0
      ? studentMarks.reduce((sum, m) => sum + Number(m.percentage), 0) / studentMarks.length
      : 0;
    
    return {
      name: student.name.split(' ')[0],
      performance: Number(average.toFixed(2)),
    };
  });

  // Prepare exam type comparison
  const examTypes = Array.from(new Set(marks.map((m) => m.exam_type)));
  const examTypeData = examTypes.map((type) => {
    const typeMarks = marks.filter((m) => m.exam_type === type);
    const average = typeMarks.length > 0
      ? typeMarks.reduce((sum, m) => sum + Number(m.percentage), 0) / typeMarks.length
      : 0;
    
    return {
      name: type,
      average: Number(average.toFixed(2)),
      count: typeMarks.length,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Subject Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Subject-wise Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={subjectPerformanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="average" fill="#3b82f6" name="Average %" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Grade Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Grade Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={gradeDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => value > 0 ? `${name}: ${value}` : null}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {gradeDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Students Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Top Students Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={studentPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="performance" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Average %"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Exam Type Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Exam Type Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={examTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="average" fill="#8b5cf6" name="Average %" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
