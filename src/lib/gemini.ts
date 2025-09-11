import { GoogleGenerativeAI } from '@google/generative-ai';
import { Question, Subject } from '@/types/test';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export class GeminiQuestionGenerator {
  private model = genAI.getGenerativeModel({ model: 'gemini-pro' });

  async generateQuestions(
    subject: Subject,
    difficulty: 'Basic' | 'Intermediate' | 'Advanced',
    count: number
  ): Promise<Question[]> {
    const prompt = this.createPrompt(subject, difficulty, count);
    
    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseQuestions(text, subject, difficulty);
    } catch (error) {
      console.error('Error generating questions:', error);
      throw new Error('Failed to generate questions from Gemini API');
    }
  }

  private createPrompt(subject: Subject, difficulty: string, count: number): string {
    return `Generate ${count} UPSC Preliminary examination style multiple choice questions for ${subject} at ${difficulty} level.

Each question should follow this EXACT JSON format:
{
  "questions": [
    {
      "id": "unique_id",
      "question": "Consider the following statements about [topic]:",
      "statements": [
        {"id": "stmt1", "text": "Statement 1 text"},
        {"id": "stmt2", "text": "Statement 2 text"},
        {"id": "stmt3", "text": "Statement 3 text"}
      ],
      "options": [
        {"id": "A", "text": "All statements are correct"},
        {"id": "B", "text": "Only statements 1 and 2 are correct"},
        {"id": "C", "text": "Only statements 2 and 3 are correct"},
        {"id": "D", "text": "None of the statements are correct"}
      ],
      "correctAnswer": ["B"],
      "explanation": "Detailed explanation of why the answer is correct"
    }
  ]
}

Requirements:
1. Questions should be authentic UPSC-style with "Consider the following statements" format
2. Include 2-4 statements per question
3. Options should reference which statements are correct/incorrect
4. Provide detailed explanations for correct answers
5. Ensure questions are factually accurate and up-to-date
6. Difficulty levels:
   - Basic: Fundamental concepts, direct facts
   - Intermediate: Application of concepts, moderate analysis
   - Advanced: Complex analysis, multiple concept integration

Subject-specific guidelines for ${subject}:
${this.getSubjectGuidelines(subject)}

Return ONLY valid JSON without any markdown formatting or additional text.`;
  }

  private getSubjectGuidelines(subject: Subject): string {
    const guidelines: Record<Subject, string> = {
      'History': 'Focus on ancient, medieval, and modern Indian history. Include freedom struggle, cultural heritage, and significant historical events.',
      'Geography': 'Cover physical geography, human geography, Indian geography, world geography, and environmental geography.',
      'Polity': 'Include Indian Constitution, governance, political processes, judiciary, legislature, executive, and federalism.',
      'Economics': 'Cover basic economic concepts, Indian economy, planning, poverty, unemployment, and economic reforms.',
      'Environment': 'Focus on environmental ecology, biodiversity, climate change, pollution, and environmental legislation.',
      'Science & Technology': 'Include basic science, space technology, defense technology, biotechnology, and recent scientific developments.',
      'Current Affairs': 'Cover recent national and international events, government schemes, and contemporary issues.',
      'Art & Culture': 'Focus on Indian art forms, literature, music, dance, festivals, and cultural heritage.'
    };
    
    return guidelines[subject] || 'Focus on fundamental concepts and their applications.';
  }

  private parseQuestions(text: string, subject: Subject, difficulty: 'Basic' | 'Intermediate' | 'Advanced'): Question[] {
    try {
      // Clean the text to ensure it's valid JSON
      const cleanText = text.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
      const parsed = JSON.parse(cleanText);
      
      if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error('Invalid response format from Gemini API');
      }

      return parsed.questions.map((q: any, index: number) => ({
        id: q.id || `${subject.toLowerCase()}_${Date.now()}_${index}`,
        question: q.question || '',
        statements: q.statements || [],
        options: q.options || [],
        correctAnswer: Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer],
        explanation: q.explanation || 'No explanation provided',
        subject,
        difficulty
      }));
    } catch (error) {
      console.error('Error parsing questions:', error);
      console.log('Raw response:', text);
      
      // Fallback: return sample questions if parsing fails
      return this.getFallbackQuestions(subject, difficulty);
    }
  }

  private getFallbackQuestions(subject: Subject, difficulty: 'Basic' | 'Intermediate' | 'Advanced'): Question[] {
    // Fallback questions for when API fails
    return [
      {
        id: `fallback_${subject.toLowerCase()}_${Date.now()}`,
        question: `Consider the following statements about ${subject}:`,
        statements: [
          { id: 'stmt1', text: 'This is a sample statement 1' },
          { id: 'stmt2', text: 'This is a sample statement 2' }
        ],
        options: [
          { id: 'A', text: 'Only statement 1 is correct' },
          { id: 'B', text: 'Only statement 2 is correct' },
          { id: 'C', text: 'Both statements are correct' },
          { id: 'D', text: 'Neither statement is correct' }
        ],
        correctAnswer: ['C'],
        explanation: 'This is a fallback question. Please check your API configuration.',
        subject,
        difficulty
      }
    ];
  }
}

export const geminiGenerator = new GeminiQuestionGenerator();