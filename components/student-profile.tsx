"use client";

import { Student } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin, Calendar, User, Sparkles } from 'lucide-react';
import { SubjectAnalysis } from "@/components/subject-analysis";
import { useState } from "react";

interface StudentProfileProps {
  student: Student;
  marks: any[];
}

export function StudentProfile({ student, marks }: StudentProfileProps) {
  const [showAIAnalysis, setShowAIAnalysis] = useState(false);

  const calculateAverage = () => {
    if (marks.length === 0) return 0;
    const sum = marks.reduce((acc, mark) => acc + Number(mark.percentage), 0);
    return (sum / marks.length).toFixed(2);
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
        <Button 
          onClick={() => setShowAIAnalysis(!showAIAnalysis)}
          className="gap-2 ml-auto"
          variant={showAIAnalysis ? "secondary" : "default"}
        >
          <Sparkles className="h-4 w-4" />
          {showAIAnalysis ? "Hide AI Analysis" : "Generate AI Analysis"}
        </Button>
      </div>

      {showAIAnalysis && (
        <SubjectAnalysis student={student} marks={marks} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Student Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col items-center">
              <Avatar className="h-32 w-32">
                <AvatarImage src={student.photo_url || undefined} alt={student.name} />
                <AvatarFallback className="bg-blue-100 text-blue-600 text-3xl">
                  {student.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-bold text-gray-900 mt-4">{student.name}</h2>
              <p className="text-gray-600">{student.admission_no}</p>
              <Badge className="mt-2" variant={student.status === 'active' ? 'default' : 'secondary'}>
                {student.status}
              </Badge>
            </div>

            <div className="space-y-3 pt-4 border-t">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-gray-400" />
                <span className="text-gray-700">{student.email}</span>
              </div>
              {student.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-700">{student.phone}</span>
                </div>
              )}
              {student.address && (
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                  <span className="text-gray-700">{student.address}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span className="text-gray-700">
                  Born: {new Date(student.date_of_birth).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <User className="h-4 w-4 text-gray-400" />
                <span className="text-gray-700 capitalize">{student.gender}</span>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h3 className="font-semibold text-gray-900 mb-3">Guardian Information</h3>
              <div className="space-y-2 text-sm">
                <p className="text-gray-700">{student.guardian_name}</p>
                <p className="text-gray-600">{student.guardian_phone}</p>
                {student.guardian_email && (
                  <p className="text-gray-600">{student.guardian_email}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Academic Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Overall Average</p>
              <p className="text-3xl font-bold text-blue-600">{calculateAverage()}%</p>
            </div>

            {marks.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p>No marks recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {marks.map((mark) => (
                  <div key={mark.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{mark.subject.name}</h4>
                        <p className="text-sm text-gray-600">{mark.subject.code} • {mark.exam_type}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(mark.exam_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-900">
                          {mark.marks_obtained}/{mark.total_marks}
                        </p>
                        <p className="text-sm font-medium text-blue-600">{mark.percentage}%</p>
                        {mark.grade && (
                          <Badge variant="outline" className="mt-1">{mark.grade}</Badge>
                        )}
                      </div>
                    </div>
                    {mark.remarks && (
                      <p className="text-sm text-gray-600 mt-3 pt-3 border-t">{mark.remarks}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
