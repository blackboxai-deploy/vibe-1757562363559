import { NextRequest, NextResponse } from 'next/server';
import { geminiGenerator } from '@/lib/gemini';
import { Subject } from '@/types/test';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subject, difficulty, count } = body;

    // Validate input
    if (!subject || !difficulty || !count) {
      return NextResponse.json(
        { error: 'Missing required fields: subject, difficulty, count' },
        { status: 400 }
      );
    }

    if (count < 1 || count > 50) {
      return NextResponse.json(
        { error: 'Question count must be between 1 and 50' },
        { status: 400 }
      );
    }

    const validDifficulties = ['Basic', 'Intermediate', 'Advanced'];
    if (!validDifficulties.includes(difficulty)) {
      return NextResponse.json(
        { error: 'Invalid difficulty level' },
        { status: 400 }
      );
    }

    const validSubjects: Subject[] = [
      'History',
      'Geography', 
      'Polity',
      'Economics',
      'Environment',
      'Science & Technology',
      'Current Affairs',
      'Art & Culture'
    ];

    if (!validSubjects.includes(subject)) {
      return NextResponse.json(
        { error: 'Invalid subject' },
        { status: 400 }
      );
    }

    // Generate questions using Gemini API
    const questions = await geminiGenerator.generateQuestions(
      subject,
      difficulty,
      count
    );

    return NextResponse.json({
      success: true,
      questions,
      metadata: {
        subject,
        difficulty,
        count: questions.length,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error in generate-questions API:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to generate questions',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'UPSC Question Generation API',
    usage: 'POST /api/generate-questions with { subject, difficulty, count }',
    supportedSubjects: [
      'History',
      'Geography',
      'Polity',
      'Economics',
      'Environment',
      'Science & Technology',
      'Current Affairs',
      'Art & Culture'
    ],
    supportedDifficulties: ['Basic', 'Intermediate', 'Advanced'],
    maxQuestions: 50
  });
}