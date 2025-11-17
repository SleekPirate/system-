"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Student } from "@/lib/types";
import Link from "next/link";

interface PerformanceTableProps {
  students: Student[];
  marks: any[];
}

export function PerformanceTable({ students, marks }: PerformanceTableProps) {
  const studentData = students.map((student) => {
    const studentMarks = marks.filter((m) => m.student?.id === student.id);
    const average = studentMarks.length > 0
      ? studentMarks.reduce((sum, m) => sum + Number(m.percentage), 0) / studentMarks.length
      : 0;
    
    const grade = average >= 90 ? "A+" : average >= 80 ? "A" : average >= 70 ? "B" : average >= 60 ? "C" : average >= 50 ? "D" : "F";
    
    return {
      id: student.id,
      name: student.name,
      admissionNo: student.admission_no,
      examsCompleted: studentMarks.length,
      average: Number(average.toFixed(2)),
      grade,
    };
  }).sort((a, b) => b.average - a.average);

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A+":
      case "A":
        return "bg-green-100 text-green-800";
      case "B":
        return "bg-blue-100 text-blue-800";
      case "C":
        return "bg-yellow-100 text-yellow-800";
      case "D":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-red-100 text-red-800";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Performance Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Rank</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Admission No</TableHead>
                <TableHead className="text-center">Exams</TableHead>
                <TableHead className="text-right">Average</TableHead>
                <TableHead className="text-center">Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentData.map((student, index) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">
                    {index === 0 && <span className="text-yellow-500">🥇</span>}
                    {index === 1 && <span className="text-gray-400">🥈</span>}
                    {index === 2 && <span className="text-orange-600">🥉</span>}
                    {index > 2 && <span>{index + 1}</span>}
                  </TableCell>
                  <TableCell>
                    <Link 
                      href={`/students/${student.id}`}
                      className="font-medium hover:text-blue-600 transition-colors"
                    >
                      {student.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-gray-600">{student.admissionNo}</TableCell>
                  <TableCell className="text-center">{student.examsCompleted}</TableCell>
                  <TableCell className="text-right font-semibold">
                    {student.average}%
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className={getGradeColor(student.grade)}>
                      {student.grade}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {studentData.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>No student performance data available.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
