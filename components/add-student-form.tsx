"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
// @ts-ignore - TypeScript path resolution issue, works at runtime
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Loader2, AlertCircle, UserPlus } from "lucide-react";
import Link from "next/link";

interface AddStudentFormProps {
  teacherGrades: number[];
  subjects: Array<{ id: string; name: string; code: string }>;
}

export function AddStudentForm({ teacherGrades, subjects }: AddStudentFormProps) {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedClass, setSelectedClass] = useState<'A' | 'B' | 'C' | null>(null);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSubject = (subjectId: string) => {
    setSelectedSubjects(prev =>
      prev.includes(subjectId)
        ? prev.filter(id => id !== subjectId)
        : [...prev, subjectId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!firstName.trim()) {
      setError("First name is required");
      return;
    }
    if (!lastName.trim()) {
      setError("Last name is required");
      return;
    }
    if (!selectedGrade) {
      setError("Grade is required");
      return;
    }
    if (!selectedClass) {
      setError("Class is required");
      return;
    }
    if (selectedSubjects.length === 0) {
      setError("At least one subject is required");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();
      
      // Create student
      const { data: student, error: studentError } = await supabase
        .from('students')
        .insert({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          name: `${firstName.trim()} ${lastName.trim()}`,
          grade: selectedGrade,
          class: selectedClass,
          status: 'active',
        })
        .select()
        .single();

      if (studentError) throw studentError;

      // Link subjects
      const subjectLinks = selectedSubjects.map(subjectId => ({
        student_id: student.id,
        subject_id: subjectId,
      }));

      const { error: subjectsError } = await supabase
        .from('student_subjects')
        .insert(subjectLinks);

      if (subjectsError) throw subjectsError;

      // Success - redirect to students page
      router.push('/students');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add student");
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/students">
          <Button variant="outline" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Add New Student</h1>
          <p className="text-muted-foreground mt-1">Fill in the required information</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Student Name */}
        <Card>
          <CardHeader>
            <CardTitle>Student Information</CardTitle>
            <CardDescription>Enter the student's name</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">
                  First Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">
                  Last Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Grade & Class */}
        <Card>
          <CardHeader>
            <CardTitle>Grade & Class</CardTitle>
            <CardDescription>Select the student's grade and class</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>
                Grade <span className="text-destructive">*</span>
              </Label>
              <div className="grid grid-cols-6 gap-2">
                {teacherGrades.sort((a, b) => a - b).map((grade) => (
                  <Button
                    key={grade}
                    type="button"
                    variant={selectedGrade === grade ? "default" : "outline"}
                    onClick={() => setSelectedGrade(grade)}
                    className="w-full"
                  >
                    {grade}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Class <span className="text-destructive">*</span>
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {(['A', 'B', 'C'] as const).map((cls) => (
                  <Button
                    key={cls}
                    type="button"
                    variant={selectedClass === cls ? "default" : "outline"}
                    onClick={() => setSelectedClass(cls)}
                    className="w-full"
                  >
                    Class {cls}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subjects */}
        <Card>
          <CardHeader>
            <CardTitle>Subjects</CardTitle>
            <CardDescription>
              Select subjects the student is registering for
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {subjects.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No subjects available. Please add subjects first.
                </p>
              ) : (
                subjects.map((subject) => (
                  <div key={subject.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={subject.id}
                      checked={selectedSubjects.includes(subject.id)}
                      onCheckedChange={() => toggleSubject(subject.id)}
                    />
                    <label
                      htmlFor={subject.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {subject.name} ({subject.code})
                    </label>
                  </div>
                ))
              )}
              {selectedSubjects.length > 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  {selectedSubjects.length} subject{selectedSubjects.length !== 1 ? 's' : ''} selected
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Submit Button */}
        <div className="flex justify-end gap-4">
          <Link href="/students">
            <Button type="button" variant="outline" disabled={isLoading}>
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={isLoading} className="gap-2">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding Student...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Add Student
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
