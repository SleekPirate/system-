"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Search } from 'lucide-react';
import Link from "next/link";

interface MarksListProps {
  marks: any[];
}

export function MarksList({ marks }: MarksListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [examTypeFilter, setExamTypeFilter] = useState<string>("all");

  const examTypes = Array.from(new Set(marks.map(m => m.exam_type)));

  const filteredMarks = marks.filter((mark) => {
    const matchesSearch = 
      mark.student?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mark.student?.admission_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mark.subject?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesExamType = examTypeFilter === "all" || mark.exam_type === examTypeFilter;
    
    return matchesSearch && matchesExamType;
  });

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return "text-green-600 bg-green-50";
    if (percentage >= 80) return "text-blue-600 bg-blue-50";
    if (percentage >= 70) return "text-yellow-600 bg-yellow-50";
    if (percentage >= 60) return "text-orange-600 bg-orange-50";
    return "text-red-600 bg-red-50";
  };

  if (marks.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-gray-500 mb-4">No marks recorded yet. Add marks to get started.</p>
        <Link href="/marks/add">
          <button className="text-blue-600 hover:text-blue-700 font-medium">
            Add Marks
          </button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by student, admission no, or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={examTypeFilter} onValueChange={setExamTypeFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by exam" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Exams</SelectItem>
              {examTypes.map((type) => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      <div className="space-y-4">
        {filteredMarks.map((mark) => (
          <Card key={mark.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div>
                      <Link 
                        href={`/students/${mark.student?.id}`}
                        className="font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                      >
                        {mark.student?.name}
                      </Link>
                      <p className="text-sm text-gray-600">{mark.student?.admission_no}</p>
                    </div>
                    <Badge variant="outline">{mark.exam_type}</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="font-medium">{mark.subject?.name}</span>
                    <span className="text-gray-400">•</span>
                    <span>{mark.subject?.code}</span>
                    <span className="text-gray-400">•</span>
                    <span>{new Date(mark.exam_date).toLocaleDateString()}</span>
                  </div>
                  {mark.remarks && (
                    <p className="text-sm text-gray-600 mt-2">{mark.remarks}</p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">
                      {mark.marks_obtained}/{mark.total_marks}
                    </p>
                    <p className={`text-sm font-medium px-3 py-1 rounded-full ${getGradeColor(Number(mark.percentage))}`}>
                      {mark.percentage}%
                    </p>
                  </div>
                  {mark.grade && (
                    <Badge className="text-lg px-4 py-2">{mark.grade}</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMarks.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-gray-500">No marks match your search criteria.</p>
        </Card>
      )}
    </div>
  );
}
