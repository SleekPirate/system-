"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface GradeSelectorProps {
  selectedGrades: number[];
  onChange: (grades: number[]) => void;
}

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const gradeColors: Record<number, string> = {
  1: "bg-rose-500 hover:bg-rose-600",
  2: "bg-orange-500 hover:bg-orange-600",
  3: "bg-yellow-500 hover:bg-yellow-600",
  4: "bg-green-500 hover:bg-green-600",
  5: "bg-teal-500 hover:bg-teal-600",
  6: "bg-sky-500 hover:bg-sky-600",
  7: "bg-blue-500 hover:bg-blue-600",
  8: "bg-purple-500 hover:bg-purple-600",
  9: "bg-fuchsia-500 hover:bg-fuchsia-600",
  10: "bg-pink-500 hover:bg-pink-600",
  11: "bg-violet-500 hover:bg-violet-600",
  12: "bg-indigo-500 hover:bg-indigo-600",
};

export function GradeSelector({ selectedGrades, onChange }: GradeSelectorProps) {
  const toggleGrade = (grade: number) => {
    if (selectedGrades.includes(grade)) {
      onChange(selectedGrades.filter((g) => g !== grade));
    } else {
      onChange([...selectedGrades, grade].sort((a, b) => a - b));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">
          Select Grades You Teach <span className="text-destructive">*</span>
        </label>
        {selectedGrades.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Clear all
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-4 gap-2">
        {GRADES.map((grade) => {
          const isSelected = selectedGrades.includes(grade);
          const colorClass = gradeColors[grade];
          
          return (
            <button
              key={grade}
              type="button"
              onClick={() => toggleGrade(grade)}
              className={cn(
                "relative h-14 rounded-lg font-semibold text-white transition-all duration-200",
                isSelected
                  ? `${colorClass} ring-2 ring-offset-2 ring-primary scale-105`
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              <span className="text-lg">Grade {grade}</span>
              {isSelected && (
                <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                  <Check className="h-3 w-3 text-primary-foreground" />
                </div>
              )}
            </button>
          );
        })}
      </div>
      
      {selectedGrades.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Selected: {selectedGrades.length} grade{selectedGrades.length !== 1 ? "s" : ""}
        </p>
      )}
      
      {selectedGrades.length === 0 && (
        <p className="text-sm text-destructive">
          Please select at least one grade
        </p>
      )}
    </div>
  );
}
