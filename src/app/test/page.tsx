"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Question, TestConfig, TestSession } from '@/types/test';
import { calculateScore, formatTime } from '@/lib/utils';

export default function TestPage() {
  const [testSession, setTestSession] = useState<TestSession | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    initializeTest();
  }, []);

  useEffect(() => {
    if (testSession && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleSubmitTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
    return undefined;
  }, [testSession, timeRemaining]);

  const initializeTest = async () => {
    try {
      setIsLoading(true);
      
      // Get test configuration from sessionStorage
      const configStr = sessionStorage.getItem('upsc-test-config');
      if (!configStr) {
        throw new Error('No test configuration found. Please start a test from the dashboard.');
      }

      const config: TestConfig = JSON.parse(configStr);
      
      // Generate questions using Gemini API
      const response = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: config.subject,
          difficulty: config.difficulty,
          count: config.questionCount
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate questions: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success || !data.questions) {
        throw new Error(data.error || 'Failed to generate questions');
      }

      // Create test session
      const session: TestSession = {
        id: `test_${Date.now()}`,
        config,
        questions: data.questions,
        startTime: new Date(),
        answers: {},
        flaggedQuestions: [],
        currentQuestionIndex: 0,
        isCompleted: false,
        timeRemaining: config.timeLimit * 60 // Convert minutes to seconds
      };

      setTestSession(session);
      setCurrentQuestion(data.questions[0]);
      setTimeRemaining(session.timeRemaining);
      setSelectedAnswers([]);
      setError(null);
      
    } catch (err) {
      console.error('Error initializing test:', err);
      setError(err instanceof Error ? err.message : 'Failed to initialize test');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = (optionId: string) => {
    if (!currentQuestion) return;

    const newSelected = selectedAnswers.includes(optionId)
      ? selectedAnswers.filter(id => id !== optionId)
      : [...selectedAnswers, optionId];

    setSelectedAnswers(newSelected);
  };

  const handleSaveAndNext = () => {
    if (!testSession || !currentQuestion) return;

    // Save current answer
    const updatedAnswers = {
      ...testSession.answers,
      [currentQuestion.id]: selectedAnswers
    };

    // Move to next question
    const nextIndex = testSession.currentQuestionIndex + 1;
    
    if (nextIndex < testSession.questions.length) {
      const nextQuestion = testSession.questions[nextIndex];
      const updatedSession = {
        ...testSession,
        answers: updatedAnswers,
        currentQuestionIndex: nextIndex
      };

      setTestSession(updatedSession);
      setCurrentQuestion(nextQuestion);
      setSelectedAnswers(updatedAnswers[nextQuestion.id] || []);
    } else {
      // Last question, finish test
      const finalSession = {
        ...testSession,
        answers: updatedAnswers,
        isCompleted: true
      };
      setTestSession(finalSession);
      handleSubmitTest(finalSession);
    }
  };

  const handlePrevious = () => {
    if (!testSession || testSession.currentQuestionIndex === 0) return;

    const prevIndex = testSession.currentQuestionIndex - 1;
    const prevQuestion = testSession.questions[prevIndex];
    
    const updatedSession = {
      ...testSession,
      answers: {
        ...testSession.answers,
        [currentQuestion?.id || '']: selectedAnswers
      },
      currentQuestionIndex: prevIndex
    };

    setTestSession(updatedSession);
    setCurrentQuestion(prevQuestion);
    setSelectedAnswers(updatedSession.answers[prevQuestion.id] || []);
  };

  const handleFlagQuestion = () => {
    if (!testSession || !currentQuestion) return;

    const isFlagged = testSession.flaggedQuestions.includes(currentQuestion.id);
    const updatedFlagged = isFlagged
      ? testSession.flaggedQuestions.filter(id => id !== currentQuestion.id)
      : [...testSession.flaggedQuestions, currentQuestion.id];

    setTestSession({
      ...testSession,
      flaggedQuestions: updatedFlagged
    });
  };

  const handleSubmitTest = async (sessionToSubmit?: TestSession) => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    const finalSession = sessionToSubmit || {
      ...testSession!,
      answers: {
        ...testSession!.answers,
        [currentQuestion?.id || '']: selectedAnswers
      },
      isCompleted: true,
      endTime: new Date()
    };

    try {
      // Calculate results
      const correctAnswers: Record<string, string[]> = {};
      finalSession.questions.forEach(q => {
        correctAnswers[q.id] = q.correctAnswer;
      });

      const results = calculateScore(finalSession.answers, correctAnswers);
      
      // Save results to localStorage
      const testResult = {
        sessionId: finalSession.id,
        ...results,
        timeTaken: (finalSession.config.timeLimit * 60) - timeRemaining,
        subjectWiseScore: {
          [finalSession.config.subject]: {
            subject: finalSession.config.subject,
            correct: results.correct,
            total: results.totalQuestions,
            percentage: results.score
          }
        },
        completedAt: new Date()
      };

      // Update user statistics
      const currentStats = JSON.parse(localStorage.getItem('upsc-test-stats') || '{"totalTests":0,"averageScore":0,"bestScore":0,"totalQuestions":0}');
      const newStats = {
        totalTests: currentStats.totalTests + 1,
        averageScore: Math.round(((currentStats.averageScore * currentStats.totalTests) + results.score) / (currentStats.totalTests + 1)),
        bestScore: Math.max(currentStats.bestScore, results.score),
        totalQuestions: currentStats.totalQuestions + results.totalQuestions
      };

      localStorage.setItem('upsc-test-stats', JSON.stringify(newStats));
      sessionStorage.setItem('upsc-test-result', JSON.stringify(testResult));
      sessionStorage.setItem('upsc-test-session', JSON.stringify(finalSession));

      // Navigate to results page
      window.location.href = '/results';
      
    } catch (err) {
      console.error('Error submitting test:', err);
      setError('Failed to submit test. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Preparing Your Test</h2>
            <p className="text-gray-600">Generating questions with AI...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">❌</span>
            </div>
            <h2 className="text-xl font-semibold text-red-900 mb-2">Error</h2>
            <p className="text-red-700 mb-4">{error}</p>
            <Button onClick={() => window.location.href = '/'} variant="outline">
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!testSession || !currentQuestion) {
    return null;
  }

  const progress = ((testSession.currentQuestionIndex + 1) / testSession.questions.length) * 100;
  const isFlagged = testSession.flaggedQuestions.includes(currentQuestion.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-4">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Test Header */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                {testSession.config.subject} - {testSession.config.difficulty}
              </h1>
              <p className="text-sm text-gray-600">
                Question {testSession.currentQuestionIndex + 1} of {testSession.questions.length}
              </p>
            </div>
            <div className="text-right">
              <div className="text-lg font-mono font-bold text-red-600">
                {formatTime(timeRemaining)}
              </div>
              <p className="text-sm text-gray-600">Time Remaining</p>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={progress} className="h-2" />
          </div>
        </div>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg">
                {currentQuestion.question}
              </CardTitle>
              <Button
                onClick={handleFlagQuestion}
                variant="outline"
                size="sm"
                className={isFlagged ? 'bg-yellow-50 border-yellow-300 text-yellow-800' : ''}
              >
                {isFlagged ? '🚩 Flagged' : '🏳️ Flag'}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Statements */}
            {currentQuestion.statements && currentQuestion.statements.length > 0 && (
              <div className="mb-6">
                <ol className="space-y-2">
                  {currentQuestion.statements.map((statement, index) => (
                    <li key={statement.id} className="flex items-start space-x-2">
                      <span className="font-medium text-gray-700 min-w-[1.5rem]">
                        {index + 1}.
                      </span>
                      <span className="text-gray-900">{statement.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option) => (
                <div
                  key={option.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                    selectedAnswers.includes(option.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  onClick={() => handleAnswerSelect(option.id)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                      selectedAnswers.includes(option.id)
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswers.includes(option.id) && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                    <div className="flex-1">
                      <span className="font-medium text-gray-900 mr-2">
                        {option.id}.
                      </span>
                      <span className="text-gray-900">{option.text}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center mb-8">
          <Button
            onClick={handlePrevious}
            disabled={testSession.currentQuestionIndex === 0}
            variant="outline"
          >
            ← Previous
          </Button>
          
          <div className="flex space-x-2">
            <Button
              onClick={handleSaveAndNext}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {testSession.currentQuestionIndex === testSession.questions.length - 1 
                ? (isSubmitting ? 'Submitting...' : 'Submit Test') 
                : 'Save & Next →'}
            </Button>
            
            <Button
              onClick={() => handleSubmitTest()}
              disabled={isSubmitting}
              variant="destructive"
            >
              {isSubmitting ? 'Submitting...' : 'Finish Test'}
            </Button>
          </div>
        </div>

        {/* Question Navigation */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Question Navigation</CardTitle>
            <CardDescription>Click on any question number to jump to that question</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {testSession.questions.map((_, index) => {
                const questionId = testSession.questions[index].id;
                const isAnswered = testSession.answers[questionId]?.length > 0;
                const isCurrent = index === testSession.currentQuestionIndex;
                const isFlaggedQ = testSession.flaggedQuestions.includes(questionId);

                return (
                  <button
                    key={index}
                    onClick={() => {
                      // Save current answer before jumping
                      const updatedAnswers = {
                        ...testSession.answers,
                        [currentQuestion.id]: selectedAnswers
                      };
                      const updatedSession = {
                        ...testSession,
                        answers: updatedAnswers,
                        currentQuestionIndex: index
                      };
                      setTestSession(updatedSession);
                      setCurrentQuestion(testSession.questions[index]);
                      setSelectedAnswers(updatedAnswers[questionId] || []);
                    }}
                    className={`w-10 h-10 rounded-md text-sm font-medium border-2 transition-colors ${
                      isCurrent
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : isAnswered
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : isFlaggedQ
                        ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                        : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-center space-x-6 mt-4 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span>Current</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-50 border-2 border-green-500 rounded"></div>
                <span>Answered</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-yellow-50 border-2 border-yellow-500 rounded"></div>
                <span>Flagged</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-white border-2 border-gray-300 rounded"></div>
                <span>Unanswered</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}