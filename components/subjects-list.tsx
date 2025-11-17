"use client";

import { Subject } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen } from 'lucide-react';
import Link from "next/link";

interface SubjectsListProps {
  subjects: Subject[];
}

export function SubjectsList({ subjects }: SubjectsListProps) {
  if (subjects.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-gray-500 mb-4">No subjects found. Add your first subject to get started.</p>
        <Link href="/subjects/add">
          <button className="text-blue-600 hover:text-blue-700 font-medium">
            Add Subject
          </button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {subjects.map((subject) => (
        <Card key={subject.id} className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <BookOpen className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">{subject.name}</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">{subject.code}</p>
                </div>
              </div>
              <Badge variant="outline">{subject.credits} Credits</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {subject.description ? (
              <p className="text-sm text-gray-600 line-clamp-3">{subject.description}</p>
            ) : (
              <p className="text-sm text-gray-400 italic">No description available</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
