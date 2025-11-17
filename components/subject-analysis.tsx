"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
// @ts-ignore - TypeScript path resolution issue, works at runtime
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, AlertCircle, BookOpen } from 'lucide-react';
import { Student } from "@/lib/types";
import ReactMarkdown from 'react-markdown';

interface SubjectAnalysisProps {
  student: Student;
  marks: any[];
}

interface SubjectData {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  marks: any[];
  average: number;
}

export function SubjectAnalysis({ student, marks }: SubjectAnalysisProps) {
  const [analyses, setAnalyses] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Group marks by subject
  const groupedBySubject = marks.reduce((acc, mark) => {
    const subjectId = mark.subject_id;
    if (!acc[subjectId]) {
      acc[subjectId] = {
        subjectId,
        subjectName: mark.subject?.name || "Unknown",
        subjectCode: mark.subject?.code || "",
        marks: [],
        average: 0,
      };
    }
    acc[subjectId].marks.push(mark);
    return acc;
  }, {} as Record<string, SubjectData>);

  const subjectData: SubjectData[] = (Object.values(groupedBySubject) as SubjectData[]).map((subject) => ({
    ...subject,
    average: subject.marks.reduce((sum: number, m: any) => sum + Number(m.percentage), 0) / subject.marks.length,
  }));

  const generateSubjectAnalysis = async (subject: SubjectData) => {
    setLoading((prev) => ({ ...prev, [subject.subjectId]: true }));
    setErrors((prev) => ({ ...prev, [subject.subjectId]: "" }));

    try {
      const response = await fetch("/api/analyze-subject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student,
          subject: {
            name: subject.subjectName,
            code: subject.subjectCode,
          },
          marks: subject.marks,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate analysis");

      const data = await response.json();
      setAnalyses((prev) => ({ ...prev, [subject.subjectId]: data.analysis }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        [subject.subjectId]: err instanceof Error ? err.message : "An error occurred",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [subject.subjectId]: false }));
    }
  };

  if (subjectData.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          No subjects found for analysis.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <BookOpen className="h-5 w-5" />
          Subject-wise AI Analysis
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={subjectData[0]?.subjectId} className="w-full">
          <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${Math.min(subjectData.length, 4)}, 1fr)` }}>
            {subjectData.map((subject) => (
              <TabsTrigger key={subject.subjectId} value={subject.subjectId} className="gap-2">
                {subject.subjectName}
                <span className="text-xs opacity-70">({subject.average.toFixed(1)}%)</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {subjectData.map((subject) => (
            <TabsContent key={subject.subjectId} value={subject.subjectId} className="space-y-4 mt-4">
              {/* Subject Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Average</p>
                  <p className="text-2xl font-bold">{subject.average.toFixed(1)}%</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Assessments</p>
                  <p className="text-2xl font-bold">{subject.marks.length}</p>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Best Score</p>
                  <p className="text-2xl font-bold">
                    {Math.max(...subject.marks.map((m) => Number(m.percentage)))}%
                  </p>
                </div>
              </div>

              {/* Analysis Section */}
              {!analyses[subject.subjectId] && !loading[subject.subjectId] && (
                <div className="text-center p-8 bg-muted/50 rounded-lg">
                  <p className="text-muted-foreground mb-4">
                    Generate AI analysis for {subject.subjectName}
                  </p>
                  <Button onClick={() => generateSubjectAnalysis(subject)}>
                    Generate Analysis
                  </Button>
                </div>
              )}

              {loading[subject.subjectId] && (
                <div className="text-center p-8 bg-muted/50 rounded-lg">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary mb-4" />
                  <p className="text-muted-foreground">Analyzing {subject.subjectName}...</p>
                </div>
              )}

              {errors[subject.subjectId] && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                  <div>
                    <p className="font-medium text-destructive">Analysis Failed</p>
                    <p className="text-sm text-destructive/80">{errors[subject.subjectId]}</p>
                  </div>
                </div>
              )}

              {analyses[subject.subjectId] && (
                <div className="bg-card rounded-lg p-6 border">
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown
                      components={{
                        h2: ({ children }) => (
                          <h2 className="text-xl font-bold text-foreground mt-6 mb-4 pb-2 border-b-2 border-primary/20">
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="text-lg font-bold text-foreground mt-4 mb-3">
                            {children}
                          </h3>
                        ),
                        ul: ({ children }) => (
                          <ul className="space-y-2 my-4 ml-4">
                            {children}
                          </ul>
                        ),
                        li: ({ children }) => (
                          <li className="text-foreground leading-relaxed">
                            {children}
                          </li>
                        ),
                        p: ({ children }) => (
                          <p className="text-foreground leading-relaxed my-3">
                            {children}
                          </p>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-bold text-foreground">
                            {children}
                          </strong>
                        ),
                      }}
                    >
                      {analyses[subject.subjectId]}
                    </ReactMarkdown>
                  </div>
                  <Button
                    onClick={() => generateSubjectAnalysis(subject)}
                    variant="outline"
                    size="sm"
                    className="mt-4"
                  >
                    Regenerate
                  </Button>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
