"use client";

import { useState } from "react";
import { Student } from "@/lib/types";
import { GradeCard } from "@/components/grade-card";
import { StudentsList } from "@/components/students-list";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface StudentsViewProps {
  students: Student[];
  teacherGrades: number[];
}

export function StudentsView({ students, teacherGrades }: StudentsViewProps) {
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);

  // Group students by grade
  const studentsByGrade = students.reduce((acc, student) => {
    const grade = student.grade || 0;
    if (!acc[grade]) acc[grade] = [];
    acc[grade].push(student);
    return acc;
  }, {} as Record<number, Student[]>);

  // Filter students based on selected grade
  const filteredStudents = selectedGrade
    ? studentsByGrade[selectedGrade] || []
    : students;

  return (
    <div className="space-y-8">
      {/* Grade Categories */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Filter by Grade
          </h2>
          {selectedGrade && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedGrade(null)}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              Clear Filter
            </Button>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {teacherGrades.sort((a, b) => a - b).map((grade) => (
            <GradeCard
              key={grade}
              grade={grade}
              studentCount={studentsByGrade[grade]?.length || 0}
              isSelected={selectedGrade === grade}
              onClick={() => setSelectedGrade(grade === selectedGrade ? null : grade)}
            />
          ))}
        </div>
      </div>

      {/* Students List */}
      <div>
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            {selectedGrade ? `Grade ${selectedGrade} Students` : "All Students"}
          </h2>
          <p className="text-gray-600 text-sm mt-1">
            Showing {filteredStudents.length} {filteredStudents.length === 1 ? "student" : "students"}
          </p>
        </div>
        <StudentsList students={filteredStudents} />
      </div>
    </div>
  );
}
