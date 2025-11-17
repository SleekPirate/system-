"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface GradeCardProps {
  grade: number;
  studentCount: number;
  isSelected: boolean;
  onClick: () => void;
}

const gradeColors: Record<number, string> = {
  1: "from-rose-500 to-rose-600",
  2: "from-orange-500 to-orange-600",
  3: "from-yellow-500 to-yellow-600",
  4: "from-green-500 to-green-600",
  5: "from-teal-500 to-teal-600",
  6: "from-sky-500 to-sky-600",
  7: "from-blue-500 to-blue-600",
  8: "from-purple-500 to-purple-600",
  9: "from-fuchsia-500 to-fuchsia-600",
  10: "from-pink-500 to-pink-600",
  11: "from-violet-500 to-violet-600",
  12: "from-indigo-500 to-indigo-600",
};

export function GradeCard({ grade, studentCount, isSelected, onClick }: GradeCardProps) {
  const colorClass = gradeColors[grade] || "from-gray-500 to-gray-600";

  return (
    <Card
      onClick={onClick}
      className={cn(
        "cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg",
        isSelected && "ring-4 ring-primary shadow-xl scale-105"
      )}
    >
      <CardContent className="p-0">
        <div className={cn("bg-gradient-to-br text-white p-6 rounded-lg", colorClass)}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold">Grade {grade}</h3>
            <Users className="h-6 w-6 opacity-80" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">{studentCount}</span>
            <span className="text-sm opacity-90">
              {studentCount === 1 ? "student" : "students"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
