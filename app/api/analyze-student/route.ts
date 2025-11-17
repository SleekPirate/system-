import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: NextRequest) {
  try {
    const { student, marks } = await request.json();

    if (!student || !marks) {
      return NextResponse.json(
        { error: "Student and marks data required" },
        { status: 400 }
      );
    }

    // Prepare marks data for analysis
    const marksData = marks.map((mark: any) => ({
      subject: mark.subject?.name || "Unknown",
      examType: mark.exam_type,
      marksObtained: mark.marks_obtained,
      totalMarks: mark.total_marks,
      percentage: mark.percentage,
      grade: mark.grade,
      date: mark.exam_date,
    }));
    console.log(marksData);
    const prompt = `You are an educational AI assistant. Analyze ${student.name}'s academic performance and provide a concise, actionable report.

Academic Performance:
${JSON.stringify(marksData, null, 2)}

Format your response using markdown with the following structure:

## 📊 Performance Overview
- Overall Average: [calculate and state]
- Status: [Excellent/Good/Needs Improvement]

## 💪 Strengths
- List top 2-3 performing subjects with percentages

## ⚠️ Areas Needing Attention
- List subjects below 60% with specific scores
- For EACH weak subject, provide:
  - **Recommended YouTube Channels:** (2-3 specific channels)
  - **Study Tools:** (2-3 specific apps/websites like Khan Academy, Quizlet, etc.)
  - **Quick Tips:** (1-2 actionable study strategies)

## 🎯 Action Plan
- 3 specific, prioritized steps to improve performance

Keep it concise, use bold text for emphasis, and be direct. Focus on practical resources and actionable advice.`;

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
          console.log(`Model overloaded, retrying... (${retries - 1} attempts left)`);
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
          retries--;
        } else {
          throw error;
        }
      }
    }
    
    throw lastError;
  } catch (error) {
    console.error("[v0] Error analyzing student:", error);
    return NextResponse.json(
      { error: "Failed to generate analysis" },
      { status: 500 }
    );
  }
}
