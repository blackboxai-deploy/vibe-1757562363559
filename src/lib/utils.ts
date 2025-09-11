import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array]
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]]
  }
  return newArray
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function calculateScore(answers: Record<string, string[]>, correctAnswers: Record<string, string[]>): {
  score: number;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
} {
  const totalQuestions = Object.keys(correctAnswers).length
  let correct = 0
  let incorrect = 0
  let unanswered = 0

  for (const questionId in correctAnswers) {
    const userAnswer = answers[questionId] || []
    const correctAnswer = correctAnswers[questionId]

    if (userAnswer.length === 0) {
      unanswered++
    } else {
      const isCorrect = 
        userAnswer.length === correctAnswer.length &&
        userAnswer.every(answer => correctAnswer.includes(answer))
      
      if (isCorrect) {
        correct++
      } else {
        incorrect++
      }
    }
  }

  const score = Math.round((correct / totalQuestions) * 100)

  return {
    score,
    totalQuestions,
    correct,
    incorrect,
    unanswered
  }
}