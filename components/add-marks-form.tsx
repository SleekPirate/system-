"use client";

import { useState } from "react";
import { useRouter } from 'next/navigation';
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from 'lucide-react';
import Link from "next/link";
import { Student, Subject } from "@/lib/types";

interface AddMarksFormProps {
  userId: string;
  students: Student[];
  subjects: Subject[];
}

export function AddMarksForm({ userId, students, subjects }: AddMarksFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [marksObtained, setMarksObtained] = useState<number>(0);
  const [totalMarks, setTotalMarks] = useState<number>(100);
  const [percentage, setPercentage] = useState<number>(0);
  const [grade, setGrade] = useState<string>("");

  const calculateGrade = (percent: number): string => {
    if (percent >= 90) return "A+";
    if (percent >= 80) return "A";
    if (percent >= 70) return "B";
    if (percent >= 60) return "C";
    if (percent >= 50) return "D";
    return "F";
  };

  const handleMarksChange = (obtained: number, total: number) => {
    setMarksObtained(obtained);
    setTotalMarks(total);
    
    if (total > 0) {
      const percent = (obtained / total) * 100;
      setPercentage(Number(percent.toFixed(2)));
      setGrade(calculateGrade(percent));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const supabase = createClient();

    try {
      const { error: insertError } = await supabase.from("marks").insert({
        student_id: formData.get("student_id") as string,
        subject_id: formData.get("subject_id") as string,
        exam_type: formData.get("exam_type") as string,
        marks_obtained: marksObtained,
        total_marks: totalMarks,
        grade: grade,
        remarks: formData.get("remarks") as string || null,
        exam_date: formData.get("exam_date") as string,
        created_by: userId,
      });

      if (insertError) throw insertError;

      router.push("/marks");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="student_id">Student *</Label>
              <Select name="student_id" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name} ({student.admission_no})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject_id">Subject *</Label>
              <Select name="subject_id" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="exam_type">Exam Type *</Label>
              <Select name="exam_type" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select exam type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Midterm">Midterm</SelectItem>
                  <SelectItem value="Final">Final</SelectItem>
                  <SelectItem value="Quiz">Quiz</SelectItem>
                  <SelectItem value="Assignment">Assignment</SelectItem>
                  <SelectItem value="Project">Project</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="exam_date">Exam Date *</Label>
              <Input
                id="exam_date"
                name="exam_date"
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Marks Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="marks_obtained">Marks Obtained *</Label>
                <Input
                  id="marks_obtained"
                  name="marks_obtained"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={marksObtained}
                  onChange={(e) => handleMarksChange(Number(e.target.value), totalMarks)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="total_marks">Total Marks *</Label>
                <Input
                  id="total_marks"
                  name="total_marks"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={totalMarks}
                  onChange={(e) => handleMarksChange(marksObtained, Number(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <Label>Percentage</Label>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{percentage}%</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Grade</Label>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{grade || "-"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remarks">Remarks</Label>
            <Textarea
              id="remarks"
              name="remarks"
              placeholder="Additional comments or feedback"
              rows={3}
            />
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <Link href="/marks" className="flex-1">
              <Button type="button" variant="outline" className="w-full gap-2">
                <ArrowLeft className="h-4 w-4" />
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Adding..." : "Add Marks"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
