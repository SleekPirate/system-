"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react';
import { Student } from "@/lib/types";
import ReactMarkdown from 'react-markdown';

interface AIAnalysisProps {
  student: Student;
  marks: any[];
}

export function AIAnalysis({ student, marks }: AIAnalysisProps) {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateAnalysis = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze-student", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ student, marks }),
      });

      if (!response.ok) throw new Error("Failed to generate analysis");

      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = () => {
    if (marks.length === 0) return { average: 0, highest: 0, lowest: 0, trend: "stable" };
    
    const percentages = marks.map(m => Number(m.percentage));
    const average = percentages.reduce((a, b) => a + b, 0) / percentages.length;
    const highest = Math.max(...percentages);
    const lowest = Math.min(...percentages);
    
    // Calculate trend from last 3 marks
    let trend = "stable";
    if (marks.length >= 3) {
      const recent = marks.slice(0, 3).map(m => Number(m.percentage));
      const oldAvg = recent[2];
      const newAvg = recent[0];
      if (newAvg > oldAvg + 5) trend = "improving";
      else if (newAvg < oldAvg - 5) trend = "declining";
    }
    
    return { average: average.toFixed(2), highest, lowest, trend };
  };

  const stats = calculateStats();

  return (
    <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-blue-600">AI-Powered Performance Analysis</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Average</p>
            <p className="text-2xl font-bold text-gray-900">{stats.average}%</p>
          </div>
          <div className="p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Highest</p>
            <p className="text-2xl font-bold text-green-600">{stats.highest}%</p>
          </div>
          <div className="p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Lowest</p>
            <p className="text-2xl font-bold text-red-600">{stats.lowest}%</p>
          </div>
          <div className="p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Trend</p>
            <div className="flex items-center gap-2">
              {stats.trend === "improving" && <TrendingUp className="h-5 w-5 text-green-600" />}
              {stats.trend === "declining" && <TrendingDown className="h-5 w-5 text-red-600" />}
              {stats.trend === "stable" && <CheckCircle className="h-5 w-5 text-blue-600" />}
              <p className="text-lg font-semibold capitalize">{stats.trend}</p>
            </div>
          </div>
        </div>

        {/* AI Analysis */}
        {!analysis && !isLoading && (
          <div className="text-center p-8 bg-white rounded-lg">
            <p className="text-gray-600 mb-4">
              Generate a comprehensive AI analysis of {student.name}'s academic performance,
              including strengths, weaknesses, and personalized recommendations.
            </p>
            <Button onClick={generateAnalysis} className="gap-2">
              Generate Analysis
            </Button>
          </div>
        )}

        {isLoading && (
          <div className="text-center p-8 bg-white rounded-lg">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600 mb-4" />
            <p className="text-gray-600">Analyzing performance data...</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            <div>
              <p className="font-medium text-red-900">Analysis Failed</p>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        {analysis && (
          <div className="bg-white rounded-lg p-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">AI Analysis Results</h3>
            <div className="prose prose-blue max-w-none">
              <ReactMarkdown
                components={{
                  h2: ({ children }) => (
                    <h2 className="text-2xl font-bold text-gray-900 mt-6 mb-4 pb-2 border-b-2 border-blue-200">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-xl font-bold text-gray-800 mt-4 mb-3">
                      {children}
                    </h3>
                  ),
                  ul: ({ children }) => (
                    <ul className="space-y-2 my-4 ml-4">
                      {children}
                    </ul>
                  ),
                  li: ({ children }) => (
                    <li className="text-gray-700 leading-relaxed">
                      {children}
                    </li>
                  ),
                  p: ({ children }) => (
                    <p className="text-gray-700 leading-relaxed my-3">
                      {children}
                    </p>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-bold text-gray-900">
                      {children}
                    </strong>
                  ),
                }}
              >
                {analysis}
              </ReactMarkdown>
            </div>
            <Button onClick={generateAnalysis} variant="outline" size="sm" className="gap-2">
              Regenerate Analysis
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
