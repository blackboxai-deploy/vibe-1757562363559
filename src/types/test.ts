export interface Question {
  id: string;
  question: string;
  statements: Statement[];
  options: Option[];
  correctAnswer: string[];
  explanation: string;
  subject: string;
  difficulty: 'Basic' | 'Intermediate' | 'Advanced';
}

export interface Statement {
  id: string;
  text: string;
}

export interface Option {
  id: string;
  text: string;
}

export interface TestConfig {
  subject: string;
  difficulty: 'Basic' | 'Intermediate' | 'Advanced';
  questionCount: number;
  timeLimit: number; // in minutes
}

export interface TestSession {
  id: string;
  config: TestConfig;
  questions: Question[];
  startTime: Date;
  endTime?: Date;
  answers: Record<string, string[]>; // questionId -> selected option ids
  flaggedQuestions: string[];
  currentQuestionIndex: number;
  isCompleted: boolean;
  timeRemaining: number; // in seconds
}

export interface TestResult {
  sessionId: string;
  score: number;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  timeTaken: number; // in seconds
  subjectWiseScore: Record<string, SubjectScore>;
  completedAt: Date;
}

export interface SubjectScore {
  subject: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface UserProgress {
  totalTestsTaken: number;
  averageScore: number;
  bestScore: number;
  subjectWiseProgress: Record<string, SubjectProgress>;
  recentTests: TestResult[];
}

export interface SubjectProgress {
  subject: string;
  testsTaken: number;
  averageScore: number;
  improvement: number; // percentage change from last test
  strongTopics: string[];
  weakTopics: string[];
}

export type Subject = 
  | 'History' 
  | 'Geography' 
  | 'Polity' 
  | 'Economics' 
  | 'Environment' 
  | 'Science & Technology'
  | 'Current Affairs'
  | 'Art & Culture';