import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: NextRequest) {
  try {
    const { student, subject, marks } = await request.json();

    if (!student || !subject || !marks) {
      return NextResponse.json(
        { error: "Student, subject, and marks data required" },
        { status: 400 }
      );
    }

    // Prepare marks data for analysis
    const marksData = marks.map((mark: any) => ({
      examType: mark.exam_type,
      marksObtained: mark.marks_obtained,
      totalMarks: mark.total_marks,
      percentage: mark.percentage,
      grade: mark.grade,
      date: mark.exam_date,
      remarks: mark.remarks,
    }));

    const prompt = `Analyze ${student.name}'s performance in ${subject.name} (${subject.code}).

Assessment Results:
${JSON.stringify(marksData, null, 2)}

Provide a focused analysis using markdown:

## 📈 Performance Summary
- Overall average and trend
- Consistency across assessments

## 💪 Strengths in ${subject.name}
- Specific areas of excellence
- Best performing assessment types

## ⚠️ Areas for Improvement
- Specific weaknesses identified
- Assessment types needing attention

## 🎯 Targeted Resources
${marksData.some((m: any) => m.percentage < 60) ? `
**YouTube Channels:**
- [Specific channel 1 for ${subject.name}]
- [Specific channel 2 for ${subject.name}]

**Study Tools:**
- [Specific tool/website 1]
- [Specific tool/website 2]

**Quick Tips:**
- [Actionable tip 1]
- [Actionable tip 2]
` : "Continue current study approach - performance is strong!"}

## 📋 Action Steps
1. [Specific action for next week]
2. [Specific action for next month]
3. [Long-term goal]

Keep it concise and actionable. Focus on ${subject.name} specifically.`;

    const genAI = new GoogleGenerativeAI(
      process.env.GOOGLE_GENERATIVE_AI_API_KEY!
    );
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Retry logic for overloaded model
    let retries = 3;
    let lastError;

    while (retries > 0) {
      try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        return NextResponse.json({ analysis: text });
      } catch (error: any) {
        lastError = error;
        if (error.status === 503 && retries > 1) {
          console.log(
            `Model overloaded, retrying... (${retries - 1} attempts left)`
          );
          await new Promise((resolve) => setTimeout(resolve, 2000));
          retries--;
        } else {
          throw error;
        }
      }
    }

    throw lastError;
  } catch (error) {
    console.error("[v0] Error analyzing subject:", error);
    return NextResponse.json(
      { error: "Failed to generate analysis" },
      { status: 500 }
    );
  }
}
