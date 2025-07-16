import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Clock, CheckCircle, XCircle, ArrowLeft, Send, Eye, Play, RotateCcw } from "lucide-react";

interface AssignmentQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';
  options?: string[];
  correctAnswer?: string | number;
  points: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  source?: string;
}

interface Assignment {
  title: string;
  subject: string;
  description: string;
  questions: AssignmentQuestion[];
  totalPoints: number;
  estimatedTime: string;
  instructions: string;
}

interface AssignmentViewerProps {
  assignment: Assignment;
  onBack: () => void;
  mode?: 'review' | 'start' | 'continue';
  existingAnswers?: Record<string, string>;
}

export default function AssignmentViewer({ 
  assignment, 
  onBack, 
  mode = 'start',
  existingAnswers = {}
}: AssignmentViewerProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(existingAnswers);
  const [submitted, setSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Safety check for assignment structure
  if (!assignment || !assignment.questions || assignment.questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Assignments
        </Button>
        <Card className="edu-card">
          <CardContent className="p-6 text-center">
            <p className="text-slate-600">Assignment could not be loaded. Please try again.</p>
            <Button onClick={onBack} className="mt-4">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRetake = () => {
    setImageFile(null);
    setImagePreview(null);
    fileInputRef.current?.click();
  };

  const handleSubmit = () => {
    // TODO: Submit answers and imageFile to backend
    setSubmitted(true);
    setShowResults(true);
  };

  const getScore = () => {
    let correct = 0;
    assignment.questions.forEach(question => {
      const userAnswer = answers[question.id];
      if (question.type === 'multiple-choice' && userAnswer === question.correctAnswer?.toString()) {
        correct++;
      } else if (question.type === 'true-false' && userAnswer === question.correctAnswer?.toString()) {
        correct++;
      }
      // For short-answer and essay, we'll consider them correct for demo purposes
      else if ((question.type === 'short-answer' || question.type === 'essay') && userAnswer?.trim()) {
        correct++;
      }
    });
    return Math.round((correct / assignment.questions.length) * 100);
  };

  const progress = ((currentQuestion + 1) / assignment.questions.length) * 100;

  // Review mode - show all questions with answers and explanations
  if (mode === 'review') {
    const score = getScore();
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Assignments
        </Button>
        
        <Card className="edu-card">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-edu-blue">Assignment Review: {assignment.title}</CardTitle>
            <div className="mt-4">
              <div className="text-4xl font-bold text-green-600 mb-2">{score}%</div>
              <p className="text-slate-600">Your score on {assignment.title}</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {assignment.questions.map((question, index) => {
                const userAnswer = answers[question.id];
                const isCorrect = question.type === 'multiple-choice' 
                  ? userAnswer === question.correctAnswer?.toString()
                  : question.type === 'true-false'
                  ? userAnswer === question.correctAnswer?.toString()
                  : true; // Assume short answers are correct for demo

                return (
                  <div key={question.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline">Question {index + 1}</Badge>
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                    
                    <p className="font-medium mb-2">{question.question}</p>
                    
                    {question.type === 'multiple-choice' && question.options && (
                      <div className="space-y-1 mb-2">
                        {question.options.map((option, optIndex) => (
                          <div key={optIndex} className={`p-2 rounded text-sm ${
                            optIndex.toString() === question.correctAnswer?.toString()
                              ? 'bg-green-100 text-green-800'
                              : optIndex.toString() === userAnswer
                              ? 'bg-red-100 text-red-800'
                              : 'bg-slate-50'
                          }`}>
                            {option} {optIndex.toString() === userAnswer && '← Your answer'}
                            {optIndex.toString() === question.correctAnswer?.toString() && '← Correct'}
                          </div>
                        ))}
                      </div>
                    )}

                    {question.type === 'true-false' && (
                      <div className="mb-2">
                        <p className="text-sm">Your answer: {userAnswer}</p>
                        <p className="text-sm">Correct answer: {question.correctAnswer?.toString()}</p>
                      </div>
                    )}

                    {(question.type === 'short-answer' || question.type === 'essay') && (
                      <div className="mb-2">
                        <p className="text-sm font-medium">Your answer:</p>
                        <p className="text-sm bg-slate-50 p-2 rounded">{userAnswer || 'No answer provided'}</p>
                      </div>
                    )}

                    <div className="text-sm text-slate-600 bg-blue-50 p-2 rounded">
                      <strong>Explanation:</strong> {question.explanation}
                    </div>
                  </div>
                );
              })}
              
              <div className="flex justify-center pt-4">
                <Button onClick={onBack} className="bg-edu-blue hover:bg-edu-blue/90">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Assignments
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Start mode - show questions only, no answers visible
  if (mode === 'start') {
    const currentQ = assignment.questions[currentQuestion];

    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={onBack} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Assignments
          </Button>
          
          <Card className="edu-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl text-edu-blue">{assignment.title}</CardTitle>
                <Badge variant="outline" className="flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  {assignment.estimatedTime}
                </Badge>
              </div>
              <p className="text-slate-600">{assignment.subject} • {assignment.totalPoints} points</p>
              <Progress value={progress} className="mt-4" />
              <p className="text-sm text-slate-500 mt-2">
                Question {currentQuestion + 1} of {assignment.questions.length}
              </p>
            </CardHeader>
          </Card>
        </div>

        <Card className="edu-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <Badge variant="outline" className="mb-2">
                  {currentQ.type.replace('-', ' ')} • {currentQ.difficulty} • {currentQ.points} pts
                </Badge>
                <CardTitle className="text-lg">Question {currentQuestion + 1}</CardTitle>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-6">
              <p className="text-slate-800 leading-relaxed">{currentQ.question}</p>

              {currentQ.type === 'multiple-choice' && currentQ.options && (
                <RadioGroup 
                  value={answers[currentQ.id] || ''} 
                  onValueChange={(value) => handleAnswerChange(currentQ.id, value)}
                >
                  {currentQ.options.map((option, index) => (
                    <div key={index} className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50">
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                      <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}

              {currentQ.type === 'true-false' && (
                <RadioGroup 
                  value={answers[currentQ.id] || ''} 
                  onValueChange={(value) => handleAnswerChange(currentQ.id, value)}
                >
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50">
                    <RadioGroupItem value="0" id="true" />
                    <Label htmlFor="true" className="cursor-pointer">True</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50">
                    <RadioGroupItem value="1" id="false" />
                    <Label htmlFor="false" className="cursor-pointer">False</Label>
                  </div>
                </RadioGroup>
              )}

              {(currentQ.type === 'short-answer' || currentQ.type === 'essay') && (
                <Textarea
                  placeholder="Type your answer here..."
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                  className="min-h-[120px]"
                />
              )}

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                  disabled={currentQuestion === 0}
                >
                  Previous
                </Button>

                {currentQuestion === assignment.questions.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={!answers[currentQ.id]}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Submit Assignment
                  </Button>
                ) : (
                  <Button
                    onClick={() => setCurrentQuestion(Math.min(assignment.questions.length - 1, currentQuestion + 1))}
                    disabled={!answers[currentQ.id]}
                    className="bg-edu-blue hover:bg-edu-blue/90"
                  >
                    Next
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="edu-card mt-6">
          <CardHeader>
            <CardTitle>Snap & Submit Work (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            {imagePreview ? (
              <div className="space-y-2">
                <img src={imagePreview} alt="Preview" className="max-w-xs rounded border" />
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleRetake}>Retake</Button>
                  <Button variant="ghost" onClick={() => setImageFile(null)}>Remove</Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-2">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleImageChange}
                />
                <Button onClick={() => fileInputRef.current?.click()}>
                  Snap Photo
                </Button>
                <span className="text-xs text-slate-500">Use your camera to snap and submit your work.</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Continue mode - show questions with existing answers
  if (mode === 'continue') {
    const currentQ = assignment.questions[currentQuestion];

    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={onBack} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Assignments
          </Button>
          
          <Card className="edu-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl text-edu-blue">{assignment.title}</CardTitle>
                <Badge variant="outline" className="flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  {assignment.estimatedTime}
                </Badge>
              </div>
              <p className="text-slate-600">{assignment.subject} • {assignment.totalPoints} points</p>
              <Progress value={progress} className="mt-4" />
              <p className="text-sm text-slate-500 mt-2">
                Question {currentQuestion + 1} of {assignment.questions.length}
              </p>
            </CardHeader>
          </Card>
        </div>

        <Card className="edu-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <Badge variant="outline" className="mb-2">
                  {currentQ.type.replace('-', ' ')} • {currentQ.difficulty} • {currentQ.points} pts
                </Badge>
                <CardTitle className="text-lg">Question {currentQuestion + 1}</CardTitle>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-6">
              <p className="text-slate-800 leading-relaxed">{currentQ.question}</p>

              {/* Show existing answer if available */}
              {answers[currentQ.id] && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <p className="text-sm font-medium text-blue-800 mb-1">Your previous answer:</p>
                  <p className="text-sm text-blue-700">{answers[currentQ.id]}</p>
                </div>
              )}

              {currentQ.type === 'multiple-choice' && currentQ.options && (
                <RadioGroup 
                  value={answers[currentQ.id] || ''} 
                  onValueChange={(value) => handleAnswerChange(currentQ.id, value)}
                >
                  {currentQ.options.map((option, index) => (
                    <div key={index} className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50">
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                      <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}

              {currentQ.type === 'true-false' && (
                <RadioGroup 
                  value={answers[currentQ.id] || ''} 
                  onValueChange={(value) => handleAnswerChange(currentQ.id, value)}
                >
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50">
                    <RadioGroupItem value="0" id="true" />
                    <Label htmlFor="true" className="cursor-pointer">True</Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50">
                    <RadioGroupItem value="1" id="false" />
                    <Label htmlFor="false" className="cursor-pointer">False</Label>
                  </div>
                </RadioGroup>
              )}

              {(currentQ.type === 'short-answer' || currentQ.type === 'essay') && (
                <Textarea
                  placeholder="Type your answer here..."
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                  className="min-h-[120px]"
                />
              )}

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                  disabled={currentQuestion === 0}
                >
                  Previous
                </Button>

                {currentQuestion === assignment.questions.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={!answers[currentQ.id]}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Submit Assignment
                  </Button>
                ) : (
                  <Button
                    onClick={() => setCurrentQuestion(Math.min(assignment.questions.length - 1, currentQuestion + 1))}
                    disabled={!answers[currentQ.id]}
                    className="bg-edu-blue hover:bg-edu-blue/90"
                  >
                    Next
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="edu-card mt-6">
          <CardHeader>
            <CardTitle>Snap & Submit Work (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            {imagePreview ? (
              <div className="space-y-2">
                <img src={imagePreview} alt="Preview" className="max-w-xs rounded border" />
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleRetake}>Retake</Button>
                  <Button variant="ghost" onClick={() => setImageFile(null)}>Remove</Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-2">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleImageChange}
                />
                <Button onClick={() => fileInputRef.current?.click()}>
                  Snap Photo
                </Button>
                <span className="text-xs text-slate-500">Use your camera to snap and submit your work.</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fallback for unknown mode
  return (
    <div className="max-w-4xl mx-auto p-6">
      <Button variant="ghost" onClick={onBack} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Assignments
      </Button>
      <Card className="edu-card">
        <CardContent className="p-6 text-center">
          <p className="text-slate-600">Invalid viewing mode. Please try again.</p>
          <Button onClick={onBack} className="mt-4">
            Go Back
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
