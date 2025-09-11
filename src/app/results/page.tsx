"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { TestResult, TestSession, Question } from '@/types/test';
import { formatTime } from '@/lib/utils';

export default function ResultsPage() {
  const [result, setResult] = useState<TestResult | null>(null);
  const [session, setSession] = useState<TestSession | null>(null);
  const [showExplanations, setShowExplanations] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load test results from sessionStorage
    const resultStr = sessionStorage.getItem('upsc-test-result');
    const sessionStr = sessionStorage.getItem('upsc-test-session');
    
    if (resultStr && sessionStr) {
      setResult(JSON.parse(resultStr));
      setSession(JSON.parse(sessionStr));
    }
    setLoading(false);
  }, []);

  const toggleExplanation = (questionId: string) => {
    setShowExplanations(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  const handleRetakeTest = () => {
    sessionStorage.removeItem('upsc-test-result');
    sessionStorage.removeItem('upsc-test-session');
    window.location.href = '/';
  };

  const getAnswerStatus = (question: Question) => {
    if (!session) return { status: 'unanswered', color: 'gray' };
    
    const userAnswer = session.answers[question.id] || [];
    const correctAnswer = question.correctAnswer;
    
    if (userAnswer.length === 0) {
      return { status: 'unanswered', color: 'gray' };
    }
    
    const isCorrect = 
      userAnswer.length === correctAnswer.length &&
      userAnswer.every(answer => correctAnswer.includes(answer));
    
    return isCorrect 
      ? { status: 'correct', color: 'green' }
      : { status: 'incorrect', color: 'red' };
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 80) return 'Excellent! 🎉';
    if (score >= 60) return 'Good job! 👍';
    if (score >= 40) return 'Keep practicing! 📚';
    return 'Need more preparation 💪';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!result || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📊</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No Results Found</h2>
            <p className="text-gray-600 mb-4">Please complete a test to view results.</p>
            <Button onClick={() => window.location.href = '/'}>
              Start New Test
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Results</h1>
          <p className="text-gray-600">
            {session.config.subject} - {session.config.difficulty} Level
          </p>
        </div>

        {/* Score Overview */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="text-center">
              <div className={`text-6xl font-bold ${getScoreColor(result.score)} mb-2`}>
                {result.score}%
              </div>
              <p className="text-xl text-gray-600 mb-4">
                {getScoreMessage(result.score)}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{result.correct}</div>
                  <p className="text-sm text-gray-600">Correct</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{result.incorrect}</div>
                  <p className="text-sm text-gray-600">Incorrect</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600">{result.unanswered}</div>
                  <p className="text-sm text-gray-600">Unanswered</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{formatTime(result.timeTaken)}</div>
                  <p className="text-sm text-gray-600">Time Taken</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Performance Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Overall Score</span>
                  <span className="font-semibold">{result.score}%</span>
                </div>
                <Progress value={result.score} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Speed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Avg per Question</span>
                  <span className="font-semibold">
                    {Math.round(result.timeTaken / result.totalQuestions)}s
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Time</span>
                  <span className="font-semibold">{formatTime(result.timeTaken)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Completion</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Attempted</span>
                  <span className="font-semibold">
                    {result.correct + result.incorrect}/{result.totalQuestions}
                  </span>
                </div>
                <Progress 
                  value={((result.correct + result.incorrect) / result.totalQuestions) * 100} 
                  className="h-2" 
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Question Review */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg">Question Review</CardTitle>
            <CardDescription>
              Review your answers and explanations for each question
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {session.questions.map((question, index) => {
                const answerStatus = getAnswerStatus(question);
                const userAnswer = session.answers[question.id] || [];
                const isExplanationVisible = showExplanations[question.id];
                
                return (
                  <div key={question.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="font-medium text-gray-900">
                            Question {index + 1}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            answerStatus.status === 'correct' 
                              ? 'bg-green-100 text-green-800'
                              : answerStatus.status === 'incorrect'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {answerStatus.status === 'correct' ? '✓ Correct' :
                             answerStatus.status === 'incorrect' ? '✗ Incorrect' : '− Unanswered'}
                          </span>
                        </div>
                        <p className="text-gray-900 mb-3">{question.question}</p>
                        
                        {/* Statements */}
                        {question.statements && question.statements.length > 0 && (
                          <div className="mb-4 pl-4 border-l-2 border-gray-200">
                            <ol className="space-y-1">
                              {question.statements.map((statement, idx) => (
                                <li key={statement.id} className="text-sm text-gray-700">
                                  <span className="font-medium">{idx + 1}.</span> {statement.text}
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {/* Options */}
                        <div className="space-y-2">
                          {question.options.map((option) => {
                            const isUserSelected = userAnswer.includes(option.id);
                            const isCorrectAnswer = question.correctAnswer.includes(option.id);
                            
                            return (
                              <div
                                key={option.id}
                                className={`p-2 rounded border text-sm ${
                                  isCorrectAnswer && isUserSelected
                                    ? 'border-green-500 bg-green-50 text-green-900'
                                    : isCorrectAnswer
                                    ? 'border-green-500 bg-green-50 text-green-900'
                                    : isUserSelected
                                    ? 'border-red-500 bg-red-50 text-red-900'
                                    : 'border-gray-200 bg-white text-gray-700'
                                }`}
                              >
                                <div className="flex items-start space-x-2">
                                  <span className="font-medium">{option.id}.</span>
                                  <span className="flex-1">{option.text}</span>
                                  {isCorrectAnswer && <span className="text-green-600 font-medium">✓</span>}
                                  {isUserSelected && !isCorrectAnswer && <span className="text-red-600 font-medium">✗</span>}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Explanation Toggle */}
                    <div className="mt-4">
                      <Button
                        onClick={() => toggleExplanation(question.id)}
                        variant="outline"
                        size="sm"
                      >
                        {isExplanationVisible ? 'Hide Explanation' : 'Show Explanation'}
                      </Button>
                      
                      {isExplanationVisible && (
                        <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                          <h4 className="font-medium text-blue-900 mb-2">Explanation</h4>
                          <p className="text-blue-800 text-sm">{question.explanation}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-center space-x-4">
          <Button onClick={handleRetakeTest} size="lg" className="px-8">
            Take Another Test
          </Button>
          <Button 
            onClick={() => window.location.href = '/'} 
            variant="outline" 
            size="lg" 
            className="px-8"
          >
            Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}