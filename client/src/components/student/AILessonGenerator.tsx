import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { 
  Brain,
  Wand2,
  BookOpen,
  Play,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Timer,
  Target,
  Lightbulb,
  Star,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Volume2,
  Eye,
  Users,
  Clock,
  Trophy
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GeneratedLesson {
  id: string;
  title: string;
  subject: string;
  difficulty: number;
  content: LessonContent;
  estimatedTime: number;
  adaptiveElements: AdaptiveElement[];
  assessmentQuestions: Question[];
  prerequisites: string[];
  learningObjectives: string[];
  generatedAt: string;
}

interface LessonContent {
  introduction: string;
  mainContent: ContentSection[];
  examples: Example[];
  practiceActivities: Activity[];
  summary: string;
}

interface ContentSection {
  type: 'text' | 'visual' | 'interactive' | 'video';
  title: string;
  content: string;
  visualAids?: string[];
  interactiveElements?: string[];
}

interface Example {
  title: string;
  problem: string;
  solution: string;
  explanation: string;
  difficulty: number;
}

interface Activity {
  id: string;
  type: 'quiz' | 'drag-drop' | 'fill-blank' | 'matching' | 'simulation';
  instructions: string;
  content: any;
  difficulty: number;
  timeLimit?: number;
}

interface AdaptiveElement {
  trigger: string;
  action: string;
  condition: string;
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: number;
  skills: string[];
}

interface LessonRequest {
  subject: string;
  topic: string;
  difficulty: number;
  duration: number;
  learningStyle: string;
  weaknessAreas: string[];
  strengthAreas: string[];
}

export default function AILessonGenerator() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentLesson, setCurrentLesson] = useState<GeneratedLesson | null>(null);
  const [lessonRequest, setLessonRequest] = useState<LessonRequest>({
    subject: 'Mathematics',
    topic: '',
    difficulty: 5,
    duration: 20,
    learningStyle: 'visual',
    weaknessAreas: [],
    strengthAreas: []
  });
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{[key: string]: number}>({});
  const [showResults, setShowResults] = useState(false);
  const [lessonProgress, setLessonProgress] = useState(0);
  const [adaptiveAdjustments, setAdaptiveAdjustments] = useState<string[]>([]);

  const generateLesson = async () => {
    if (!lessonRequest.topic.trim()) {
      toast({
        title: "Topic Required",
        description: "Please enter a topic for lesson generation",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);

    // Simulate AI lesson generation
    setTimeout(() => {
      const mockLesson: GeneratedLesson = {
        id: `lesson-${Date.now()}`,
        title: `${lessonRequest.topic} - Adaptive Learning`,
        subject: lessonRequest.subject,
        difficulty: lessonRequest.difficulty,
        estimatedTime: lessonRequest.duration,
        generatedAt: new Date().toISOString(),
        prerequisites: ["Basic arithmetic", "Number sense"],
        learningObjectives: [
          `Understand core concepts of ${lessonRequest.topic}`,
          "Apply knowledge to solve problems",
          "Demonstrate mastery through assessment"
        ],
        content: {
          introduction: `Welcome to this personalized lesson on ${lessonRequest.topic}! This lesson has been specifically designed based on your learning style (${lessonRequest.learningStyle}) and current skill level.`,
          mainContent: [
            {
              type: lessonRequest.learningStyle === 'visual' ? 'visual' : 
                   lessonRequest.learningStyle === 'auditory' ? 'video' : 'interactive',
              title: `Understanding ${lessonRequest.topic}`,
              content: `Let's explore the fundamentals of ${lessonRequest.topic} through ${lessonRequest.learningStyle} learning methods.`,
              visualAids: lessonRequest.learningStyle === 'visual' ? 
                ["Interactive diagram", "Step-by-step visual guide", "Concept map"] : undefined,
              interactiveElements: lessonRequest.learningStyle === 'kinesthetic' ? 
                ["Drag and drop activity", "Virtual manipulatives", "Simulation"] : undefined
            },
            {
              type: 'text',
              title: "Key Concepts",
              content: `The main ideas you'll master in this ${lessonRequest.topic} lesson include practical applications and problem-solving strategies.`
            }
          ],
          examples: [
            {
              title: `Basic ${lessonRequest.topic} Example`,
              problem: `Solve this ${lessonRequest.topic} problem step by step.`,
              solution: "Step-by-step solution tailored to your learning level.",
              explanation: "This example demonstrates the core principles we just learned.",
              difficulty: lessonRequest.difficulty - 1
            },
            {
              title: `Advanced ${lessonRequest.topic} Application`,
              problem: `Apply ${lessonRequest.topic} concepts to this real-world scenario.`,
              solution: "Detailed solution with multiple approaches.",
              explanation: "This shows how to apply concepts in practical situations.",
              difficulty: lessonRequest.difficulty + 1
            }
          ],
          practiceActivities: [
            {
              id: 'activity-1',
              type: 'quiz',
              instructions: `Test your understanding of ${lessonRequest.topic} with these adaptive questions.`,
              content: {},
              difficulty: lessonRequest.difficulty,
              timeLimit: 300
            }
          ],
          summary: `Great work! You've completed the ${lessonRequest.topic} lesson. The AI has adjusted the content based on your performance.`
        },
        adaptiveElements: [
          {
            trigger: "incorrect_answer",
            action: "provide_hint",
            condition: "accuracy < 70%"
          },
          {
            trigger: "fast_completion",
            action: "increase_difficulty",
            condition: "completion_time < 50% expected"
          },
          {
            trigger: "struggling",
            action: "add_scaffolding",
            condition: "multiple_incorrect_attempts"
          }
        ],
        assessmentQuestions: [
          {
            id: 'q1',
            question: `Which of the following best describes ${lessonRequest.topic}?`,
            options: [
              "A fundamental mathematical concept",
              "An advanced theory",
              "A basic calculation method",
              "A problem-solving strategy"
            ],
            correctAnswer: 0,
            explanation: `${lessonRequest.topic} is indeed a fundamental concept that builds the foundation for more advanced learning.`,
            difficulty: lessonRequest.difficulty,
            skills: [lessonRequest.topic, "Conceptual understanding"]
          },
          {
            id: 'q2',
            question: `How would you apply ${lessonRequest.topic} to solve real-world problems?`,
            options: [
              "By memorizing formulas",
              "By understanding the underlying principles",
              "By copying examples",
              "By avoiding complex scenarios"
            ],
            correctAnswer: 1,
            explanation: "Understanding principles allows for flexible application to various situations.",
            difficulty: lessonRequest.difficulty + 1,
            skills: [lessonRequest.topic, "Application", "Critical thinking"]
          },
          {
            id: 'q3',
            question: `What is the most important aspect of mastering ${lessonRequest.topic}?`,
            options: [
              "Speed of calculation",
              "Memorization of facts",
              "Understanding connections",
              "Following procedures"
            ],
            correctAnswer: 2,
            explanation: "Understanding connections helps you see how concepts relate and build upon each other.",
            difficulty: lessonRequest.difficulty,
            skills: [lessonRequest.topic, "Conceptual connections", "Synthesis"]
          }
        ]
      };

      setCurrentLesson(mockLesson);
      setIsGenerating(false);
      setCurrentQuestionIndex(0);
      setUserAnswers({});
      setShowResults(false);
      setLessonProgress(0);

      toast({
        title: "Lesson Generated!",
        description: `Your personalized ${lessonRequest.topic} lesson is ready.`
      });
    }, 2000);
  };

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }));
  };

  const submitAnswer = () => {
    if (!currentLesson) return;

    const currentQuestion = currentLesson.assessmentQuestions[currentQuestionIndex];
    const userAnswer = userAnswers[currentQuestion.id];
    const isCorrect = userAnswer === currentQuestion.correctAnswer;

    // Adaptive adjustments based on performance
    if (!isCorrect) {
      setAdaptiveAdjustments(prev => [
        ...prev,
        `Provided additional explanation for ${currentQuestion.skills.join(', ')}`
      ]);
    }

    // Move to next question or show results
    if (currentQuestionIndex < currentLesson.assessmentQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setLessonProgress(((currentQuestionIndex + 1) / currentLesson.assessmentQuestions.length) * 100);
    } else {
      setShowResults(true);
      setLessonProgress(100);
    }
  };

  const getScore = () => {
    if (!currentLesson) return 0;

    let correct = 0;
    currentLesson.assessmentQuestions.forEach(question => {
      if (userAnswers[question.id] === question.correctAnswer) {
        correct++;
      }
    });

    return Math.round((correct / currentLesson.assessmentQuestions.length) * 100);
  };

  const restartLesson = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setShowResults(false);
    setLessonProgress(0);
    setAdaptiveAdjustments([]);
  };

  const saveLesson = async () => {
    if (!currentLesson) return;

    try {
      setSaving(true);

      // Save the lesson to the server
      // Assuming apiRequest is defined elsewhere and handles the API call
      // const response = await apiRequest("POST", "/api/lessons/save", {
      //   title: currentLesson.title,
      //   subject: currentLesson.subject,
      //   content: currentLesson,
      //   studentId: 1, // Using default student ID for demo
      //   difficulty: currentLesson.difficulty,
      //   estimatedTime: currentLesson.estimatedTime
      // });

      //Simulating API call for demo purposes
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const response = {ok: true};

      if (response.ok) {
        alert("Lesson saved successfully!");
      } else {
        throw new Error("Failed to save lesson");
      }
    } catch (error) {
      console.error("Error saving lesson:", error);
      alert("Failed to save lesson. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const renderLessonGenerator = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Wand2 className="w-5 h-5 mr-2 text-purple-500" />
          AI Lesson Generator
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="subject">Subject</Label>
              <select 
                className="w-full p-2 border rounded-md mt-1"
                value={lessonRequest.subject}
                onChange={(e) => setLessonRequest(prev => ({ ...prev, subject: e.target.value }))}
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English">English</option>
                <option value="History">History</option>
              </select>
            </div>

            <div>
              <Label htmlFor="topic">Topic</Label>
              <Input
                id="topic"
                placeholder="e.g., Fractions, Photosynthesis, Essay Writing"
                value={lessonRequest.topic}
                onChange={(e) => setLessonRequest(prev => ({ ...prev, topic: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label>Difficulty Level</Label>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm">1</span>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={lessonRequest.difficulty}
                  onChange={(e) => setLessonRequest(prev => ({ ...prev, difficulty: parseInt(e.target.value) }))}
                  className="flex-1"
                />
                <span className="text-sm">10</span>
              </div>
              <p className="text-sm text-slate-600 mt-1">Level: {lessonRequest.difficulty}</p>
            </div>

            <div>
              <Label>Duration (minutes)</Label>
              <Input
                type="number"
                min="5"
                max="60"
                value={lessonRequest.duration}
                onChange={(e) => setLessonRequest(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
              />
            </div>

            <div>
              <Label>Learning Style</Label>
              <select 
                className="w-full p-2 border rounded-md mt-1"
                value={lessonRequest.learningStyle}
                onChange={(e) => setLessonRequest(prev => ({ ...prev, learningStyle: e.target.value }))}
              >
                <option value="visual">Visual</option>
                <option value="auditory">Auditory</option>
                <option value="kinesthetic">Kinesthetic</option>
                <option value="reading">Reading/Writing</option>
              </select>
            </div>
          </div>

          <Button 
            onClick={generateLesson} 
            disabled={isGenerating || !lessonRequest.topic.trim()}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Brain className="w-4 h-4 mr-2 animate-spin" />
                Generating Personalized Lesson...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate AI Lesson
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderLessonContent = () => {
    if (!currentLesson) return null;

    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <BookOpen className="w-5 h-5 mr-2 text-blue-500" />
                {currentLesson.title}
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">
                  <Timer className="w-3 h-3 mr-1" />
                  {currentLesson.estimatedTime}min
                </Badge>
                <Badge variant="outline">
                  <Target className="w-3 h-3 mr-1" />
                  Level {currentLesson.difficulty}
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-slate-800 mb-2">Learning Objectives</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                  {currentLesson.learningObjectives.map((objective, index) => (
                    <li key={index}>{objective}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-2">Introduction</h4>
                <p className="text-slate-700">{currentLesson.content.introduction}</p>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-2">Main Content</h4>
                <div className="space-y-3">
                  {currentLesson.content.mainContent.map((section, index) => (
                    <div key={index} className="p-3 bg-slate-50 rounded-lg">
                      <h5 className="font-medium text-slate-800 mb-2 flex items-center">
                        {section.type === 'visual' && <Eye className="w-4 h-4 mr-2 text-blue-500" />}
                        {section.type === 'video' && <Volume2 className="w-4 h-4 mr-2 text-green-500" />}
                        {section.type === 'interactive' && <Users className="w-4 h-4 mr-2 text-purple-500" />}
                        {section.title}
                      </h5>
                      <p className="text-sm text-slate-600">{section.content}</p>

                      {section.visualAids && (
                        <div className="mt-2">
                          <span className="text-xs font-medium text-blue-700">Visual Aids: </span>
                          <span className="text-xs text-slate-600">{section.visualAids.join(', ')}</span>
                        </div>
                      )}

                      {section.interactiveElements && (
                        <div className="mt-2">
                          <span className="text-xs font-medium text-purple-700">Interactive: </span>
                          <span className="text-xs text-slate-600">{section.interactiveElements.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-2">Examples</h4>
                <div className="space-y-3">
                  {currentLesson.content.examples.map((example, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <h5 className="font-medium text-slate-800 mb-1">{example.title}</h5>
                      <p className="text-sm text-slate-700 mb-2">{example.problem}</p>
                      <div className="bg-green-50 p-2 rounded text-sm">
                        <strong>Solution:</strong> {example.solution}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{example.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderAssessment = () => {
    if (!currentLesson || showResults) return null;

    const currentQuestion = currentLesson.assessmentQuestions[currentQuestionIndex];
    const userAnswer = userAnswers[currentQuestion.id];

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Brain className="w-5 h-5 mr-2 text-purple-500" />
              Assessment Question {currentQuestionIndex + 1}
            </div>
            <Badge variant="outline">
              {currentQuestionIndex + 1} of {currentLesson.assessmentQuestions.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Progress value={lessonProgress} className="h-2" />

            <div>
              <h4 className="font-semibold text-slate-800 mb-3">{currentQuestion.question}</h4>

              <RadioGroup 
                value={userAnswer?.toString()} 
                onValueChange={(value) => handleAnswerSelect(currentQuestion.id, parseInt(value))}
              >
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 rounded hover:bg-slate-50">
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="outline">
                <Target className="w-3 h-3 mr-1" />
                Difficulty: {currentQuestion.difficulty}/10
              </Badge>
              <Badge variant="outline">
                <Star className="w-3 h-3 mr-1" />
                Skills: {currentQuestion.skills.join(', ')}
              </Badge>
            </div>

            <Button 
              onClick={submitAnswer} 
              disabled={userAnswer === undefined}
              className="w-full"
            >
              {currentQuestionIndex < currentLesson.assessmentQuestions.length - 1 ? (
                <>
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Next Question
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Complete Assessment
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderResults = () => {
    if (!currentLesson || !showResults) return null;

    const score = getScore();
    const correctAnswers = currentLesson.assessmentQuestions.filter(q => 
      userAnswers[q.id] === q.correctAnswer
    ).length;

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
            Lesson Complete!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-slate-800 mb-2">{score}%</div>
              <p className="text-slate-600">
                {correctAnswers} out of {currentLesson.assessmentQuestions.length} correct
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-3 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">What You Mastered</h4>
                <ul className="text-sm text-green-700 space-y-1">
                  {currentLesson.assessmentQuestions
                    .filter(q => userAnswers[q.id] === q.correctAnswer)
                    .flatMap(q => q.skills)
                    .filter((skill, index, array) => array.indexOf(skill) === index)
                    .map(skill => (
                      <li key={skill} className="flex items-center">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {skill}
                      </li>
                    ))
                  }
                </ul>
              </div>

              <div className="p-3 bg-yellow-50 rounded-lg">
                <h4 className="font-semibold text-yellow-800 mb-2">Areas for Review</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  {currentLesson.assessmentQuestions
                    .filter(q => userAnswers[q.id] !== q.correctAnswer)
                    .flatMap(q => q.skills)
                    .filter((skill, index, array) => array.indexOf(skill) === index)
                    .map(skill => (
                      <li key={skill} className="flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {skill}
                      </li>
                    ))
                  }
                </ul>
              </div>
            </div>

            {adaptiveAdjustments.length > 0 && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">AI Adaptations Made</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  {adaptiveAdjustments.map((adjustment, index) => (
                    <li key={index} className="flex items-center">
                      <Brain className="w-3 h-3 mr-1" />
                      {adjustment}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex space-x-2">
              <Button onClick={restartLesson} variant="outline" className="flex-1">
                <RotateCcw className="w-4 h-4 mr-2" />
                Retry Assessment
              </Button>
              <Button onClick={() => setCurrentLesson(null)} className="flex-1">
                <Sparkles className="w-4 h-4 mr-2" />
                Generate New Lesson
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">AI Lesson Generator</h2>
          <p className="text-slate-600">Create personalized, adaptive lessons powered by AI</p>
        </div>
        {currentLesson && (
          <div className="flex items-center space-x-2">
              <Badge className="bg-purple-100 text-purple-800">
                <Brain className="w-3 h-3 mr-1" />
                AI Generated
              </Badge>
              <Button onClick={saveLesson} variant="outline" disabled={saving}>
                <BookOpen className="w-4 h-4 mr-2" />
                {saving ? "Saving..." : "Save Lesson"}
              </Button>
          </div>
        )}
      </div>

      {!currentLesson && renderLessonGenerator()}
      {currentLesson && !showResults && renderLessonContent()}
      {currentLesson && !showResults && renderAssessment()}
      {currentLesson && showResults && renderResults()}
    </div>
  );
}