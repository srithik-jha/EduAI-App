import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { 
  CheckCircle2, 
  X, 
  Clock, 
  Play, 
  Pause,
  SkipForward,
  Volume2,
  FileText,
  Beaker,
  GamepadIcon,
  Users,
  Target,
  Trophy,
  Star
} from "lucide-react";

interface LessonActivity {
  id: string;
  title: string;
  type: 'lesson' | 'video' | 'practice' | 'quiz' | 'project' | 'game' | 'discussion' | 'lab' | 'reading' | 'presentation';
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  status: 'locked' | 'available' | 'in-progress' | 'completed' | 'mastered';
  xp: number;
  description: string;
  skills: string[];
  content?: any;
}

interface ActivityPlayerProps {
  activity: LessonActivity;
  onComplete: (activityId: string, score?: number) => void;
  onClose: () => void;
}

export default function ActivityPlayer({ activity, onComplete, onClose }: ActivityPlayerProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userAnswers, setUserAnswers] = useState<any>({});
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleActivityComplete = () => {
    setIsPlaying(false);
    setShowResults(true);
    
    // Calculate score based on activity type
    let finalScore = 0;
    if (activity.type === 'quiz') {
      finalScore = Math.round((score / Object.keys(getActivityContent().questions || {}).length) * 100);
    } else {
      finalScore = Math.min(100, Math.max(60, 100 - Math.floor(timeElapsed / 60) * 2)); // Time-based scoring
    }
    
    setTimeout(() => {
      onComplete(activity.id, finalScore);
    }, 3000);
  };

  const getActivityContent = () => {
    // Mock content based on activity type and specific activity
    switch (activity.id) {
      case 'intro-variables':
        return {
          type: 'lesson',
          steps: [
            {
              title: "What Are Variables?",
              content: "Variables are like containers that hold different values. Think of them as labeled boxes where you can store numbers or information.",
              interactive: {
                type: "drag-drop",
                items: ["x", "y", "temperature", "age", "speed"],
                prompt: "Drag the variables into the 'Variable Box'"
              }
            },
            {
              title: "Using Variables in Real Life",
              content: "When you say 'I am 15 years old', the number 15 is the value, and 'age' is the variable name.",
              interactive: {
                type: "fill-blank",
                sentence: "If Sarah's ____ is 16 and Tom's ____ is 14, what is the ____ of their ages?",
                answers: ["age", "age", "sum"]
              }
            },
            {
              title: "Practice with Variables",
              content: "Let's practice identifying variables in mathematical expressions.",
              interactive: {
                type: "multiple-choice",
                question: "In the expression 2x + 5, what is the variable?",
                options: ["2", "x", "5", "+"],
                correct: 1
              }
            }
          ]
        };
      
      case 'equation-balance':
        return {
          type: 'game',
          gameData: {
            title: "Balance the Equation",
            instructions: "Move numbers and variables to keep both sides equal",
            levels: [
              {
                equation: "x + 3 = 7",
                goal: "Find the value of x",
                solution: 4
              },
              {
                equation: "2y - 1 = 9",
                goal: "Find the value of y",
                solution: 5
              },
              {
                equation: "3z + 2 = 14",
                goal: "Find the value of z",
                solution: 4
              }
            ]
          }
        };

      case 'linear-equations-lab':
        return {
          type: 'lab',
          labData: {
            title: "Linear Equations Investigation",
            materials: ["Graph paper", "Ruler", "Calculator", "Data collection sheet"],
            procedures: [
              "Collect data on plant growth over 7 days",
              "Record measurements in a table",
              "Plot points on a coordinate plane",
              "Find the line of best fit",
              "Write the equation of the line"
            ],
            questions: [
              "What is the slope of your line?",
              "What does the y-intercept represent?",
              "Predict the plant height after 10 days"
            ]
          }
        };

      case 'virtual-microscope':
        return {
          type: 'lab',
          labData: {
            title: "Virtual Microscopy Lab",
            materials: ["Virtual microscope", "Digital specimens", "Observation log"],
            procedures: [
              "Adjust microscope focus to 10x magnification",
              "Observe the onion cell specimen",
              "Identify and label cell structures",
              "Switch to 40x magnification",
              "Compare with cheek cell specimen",
              "Record observations and differences"
            ],
            specimens: [
              { name: "Onion cells", type: "plant", structures: ["cell wall", "nucleus", "cytoplasm"] },
              { name: "Cheek cells", type: "animal", structures: ["cell membrane", "nucleus", "cytoplasm"] }
            ]
          }
        };

      case 'story-elements':
        return {
          type: 'lesson',
          steps: [
            {
              title: "What Makes a Great Story?",
              content: "Every compelling story has five key elements: character, setting, plot, conflict, and theme.",
              interactive: {
                type: "story-builder",
                prompt: "Create a character for your story",
                elements: ["name", "age", "personality", "goal"]
              }
            },
            {
              title: "Building Plot Structure",
              content: "Stories follow a pattern: exposition, rising action, climax, falling action, and resolution.",
              interactive: {
                type: "plot-diagram",
                story: "Cinderella",
                phases: ["Introduction", "Problems arise", "Turning point", "Resolution", "Ending"]
              }
            }
          ]
        };

      default:
        return {
          type: 'quiz',
          questions: [
            {
              question: `What is the main focus of ${activity.title}?`,
              options: [
                "Understanding core concepts",
                "Memorizing facts",
                "Taking tests",
                "Reading textbooks"
              ],
              correct: 0
            },
            {
              question: "How does this activity help you learn?",
              options: [
                "Through passive reading",
                "Through interactive engagement",
                "Through repetition only",
                "Through competition"
              ],
              correct: 1
            }
          ]
        };
    }
  };

  const renderActivityContent = () => {
    const content = getActivityContent();

    switch (activity.type) {
      case 'lesson':
        return renderLessonContent(content);
      case 'game':
        return renderGameContent(content);
      case 'lab':
        return renderLabContent(content);
      case 'quiz':
        return renderQuizContent(content);
      case 'video':
        return renderVideoContent();
      case 'reading':
        return renderReadingContent();
      case 'practice':
        return renderPracticeContent();
      case 'project':
        return renderProjectContent();
      case 'discussion':
        return renderDiscussionContent();
      case 'presentation':
        return renderPresentationContent();
      default:
        return renderDefaultContent();
    }
  };

  const renderLessonContent = (content: any) => {
    const steps = content.steps || [];
    const currentStepData = steps[currentStep];

    if (!currentStepData) {
      return <div>Loading lesson content...</div>;
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">{currentStepData.title}</h3>
          <Badge variant="outline">Step {currentStep + 1} of {steps.length}</Badge>
        </div>
        
        <Progress value={((currentStep + 1) / steps.length) * 100} className="h-2" />
        
        <div className="bg-blue-50 p-6 rounded-lg">
          <p className="text-slate-700 mb-4">{currentStepData.content}</p>
          
          {currentStepData.interactive && (
            <div className="space-y-4">
              {currentStepData.interactive.type === 'multiple-choice' && (
                <div>
                  <p className="font-medium mb-3">{currentStepData.interactive.question}</p>
                  <RadioGroup value={userAnswers[currentStep]} onValueChange={(value) => setUserAnswers({...userAnswers, [currentStep]: value})}>
                    {currentStepData.interactive.options.map((option: string, index: number) => (
                      <div key={index} className="flex items-center space-x-2">
                        <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                        <Label htmlFor={`option-${index}`}>{option}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              )}
              
              {currentStepData.interactive.type === 'fill-blank' && (
                <div>
                  <p className="font-medium mb-3">Fill in the blanks:</p>
                  <div className="space-y-2">
                    {currentStepData.interactive.answers.map((answer: string, index: number) => (
                      <Input 
                        key={index}
                        placeholder={`Blank ${index + 1}`}
                        value={userAnswers[`${currentStep}-${index}`] || ''}
                        onChange={(e) => setUserAnswers({...userAnswers, [`${currentStep}-${index}`]: e.target.value})}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            Previous
          </Button>
          <Button 
            onClick={() => {
              if (currentStep < steps.length - 1) {
                setCurrentStep(currentStep + 1);
              } else {
                handleActivityComplete();
              }
            }}
          >
            {currentStep < steps.length - 1 ? 'Next' : 'Complete Lesson'}
          </Button>
        </div>
      </div>
    );
  };

  const renderGameContent = (content: any) => {
    const gameData = content.gameData || {};
    const levels = gameData.levels || [];
    const currentLevel = levels[currentStep] || {};

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-purple-600">{gameData.title}</h3>
          <p className="text-slate-600">{gameData.instructions}</p>
        </div>
        
        <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-8 rounded-xl">
          <div className="text-center mb-6">
            <h4 className="text-xl font-semibold">Level {currentStep + 1}</h4>
            <p className="text-slate-600">{currentLevel.goal}</p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-mono bg-white p-4 rounded-lg shadow-inner mb-4">
              {currentLevel.equation}
            </div>
            
            <div className="space-y-4">
              <Input 
                type="number"
                placeholder="Enter your answer"
                value={userAnswers[currentStep] || ''}
                onChange={(e) => setUserAnswers({...userAnswers, [currentStep]: e.target.value})}
                className="text-center text-xl"
              />
              
              <Button 
                onClick={() => {
                  const isCorrect = parseInt(userAnswers[currentStep]) === currentLevel.solution;
                  if (isCorrect) {
                    setScore(score + 1);
                    if (currentStep < levels.length - 1) {
                      setCurrentStep(currentStep + 1);
                    } else {
                      handleActivityComplete();
                    }
                  }
                }}
                className="bg-purple-600 hover:bg-purple-700"
              >
                Check Answer
              </Button>
            </div>
          </div>
        </div>
        
        <div className="flex justify-center">
          <Badge variant="outline">
            Score: {score}/{levels.length}
          </Badge>
        </div>
      </div>
    );
  };

  const renderLabContent = (content: any) => {
    const labData = content.labData || {};
    
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-2">
          <Beaker className="w-6 h-6 text-green-600" />
          <h3 className="text-xl font-semibold">{labData.title}</h3>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Materials Needed</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {labData.materials?.map((material: string, index: number) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                    {material}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Procedures</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {labData.procedures?.map((procedure: string, index: number) => (
                  <li key={index} className="flex items-start">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold mr-3 mt-0.5">
                      {index + 1}
                    </span>
                    <span className="text-sm">{procedure}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
        
        {labData.specimens && (
          <Card>
            <CardHeader>
              <CardTitle>Specimens to Observe</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {labData.specimens.map((specimen: any, index: number) => (
                  <div key={index} className="border rounded-lg p-4">
                    <h4 className="font-semibold">{specimen.name}</h4>
                    <p className="text-sm text-slate-600 mb-2">Type: {specimen.type}</p>
                    <div className="space-y-1">
                      {specimen.structures.map((structure: string, structIndex: number) => (
                        <Badge key={structIndex} variant="outline" className="mr-1">
                          {structure}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        <div className="space-y-4">
          <h4 className="font-semibold">Lab Observations</h4>
          <Textarea 
            placeholder="Record your observations here..."
            value={userAnswers.observations || ''}
            onChange={(e) => setUserAnswers({...userAnswers, observations: e.target.value})}
            rows={4}
          />
        </div>
        
        <Button onClick={handleActivityComplete} className="w-full">
          Submit Lab Report
        </Button>
      </div>
    );
  };

  const renderQuizContent = (content: any) => {
    const questions = content.questions || [];
    const currentQuestion = questions[currentStep];

    if (!currentQuestion) {
      return renderQuizResults();
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">Question {currentStep + 1}</h3>
          <Badge variant="outline">{currentStep + 1} of {questions.length}</Badge>
        </div>
        
        <Progress value={((currentStep + 1) / questions.length) * 100} className="h-2" />
        
        <Card>
          <CardContent className="p-6">
            <h4 className="text-lg mb-4">{currentQuestion.question}</h4>
            
            <RadioGroup 
              value={userAnswers[currentStep]} 
              onValueChange={(value) => setUserAnswers({...userAnswers, [currentStep]: value})}
            >
              {currentQuestion.options.map((option: string, index: number) => (
                <div key={index} className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50">
                  <RadioGroupItem value={index.toString()} id={`q${currentStep}-option-${index}`} />
                  <Label htmlFor={`q${currentStep}-option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>
        
        <div className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            Previous
          </Button>
          <Button 
            onClick={() => {
              if (userAnswers[currentStep] === currentQuestion.correct.toString()) {
                setScore(score + 1);
              }
              
              if (currentStep < questions.length - 1) {
                setCurrentStep(currentStep + 1);
              } else {
                handleActivityComplete();
              }
            }}
            disabled={!userAnswers[currentStep]}
          >
            {currentStep < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </Button>
        </div>
      </div>
    );
  };

  const renderVideoContent = () => (
    <div className="space-y-6">
      <div className="bg-slate-100 rounded-lg p-8 text-center">
        <Play className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">{activity.title}</h3>
        <p className="text-slate-600 mb-4">Interactive video content with embedded questions</p>
        <Button onClick={() => setIsPlaying(!isPlaying)}>
          {isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
          {isPlaying ? 'Pause' : 'Play'} Video
        </Button>
      </div>
      
      {isPlaying && (
        <div className="space-y-4">
          <Progress value={(timeElapsed / 300) * 100} className="h-2" />
          <p className="text-center text-sm text-slate-600">
            Time: {formatTime(timeElapsed)} / 5:00
          </p>
          
          {timeElapsed > 120 && (
            <Card className="bg-yellow-50 border-yellow-200">
              <CardContent className="p-4">
                <h4 className="font-semibold mb-2">Quick Check!</h4>
                <p className="text-sm mb-3">What was the main concept explained in the video so far?</p>
                <Input 
                  placeholder="Type your answer here..."
                  value={userAnswers.midCheck || ''}
                  onChange={(e) => setUserAnswers({...userAnswers, midCheck: e.target.value})}
                />
              </CardContent>
            </Card>
          )}
          
          {timeElapsed >= 300 && (
            <Button onClick={handleActivityComplete} className="w-full">
              Complete Video Activity
            </Button>
          )}
        </div>
      )}
    </div>
  );

  const renderDefaultContent = () => (
    <div className="space-y-6 text-center">
      <FileText className="w-16 h-16 text-slate-400 mx-auto" />
      <div>
        <h3 className="text-xl font-semibold mb-2">{activity.title}</h3>
        <p className="text-slate-600 mb-4">{activity.description}</p>
        <p className="text-sm text-slate-500">Complete this activity to earn {activity.xp} XP</p>
      </div>
      <div className="space-y-4">
        <Textarea 
          placeholder="Reflect on what you've learned..."
          value={userAnswers.reflection || ''}
          onChange={(e) => setUserAnswers({...userAnswers, reflection: e.target.value})}
          rows={4}
        />
        <Button onClick={handleActivityComplete} className="w-full">
          Complete Activity
        </Button>
      </div>
    </div>
  );

  const renderQuizResults = () => (
    <div className="text-center space-y-6">
      <Trophy className="w-16 h-16 text-yellow-500 mx-auto" />
      <div>
        <h3 className="text-2xl font-bold mb-2">Quiz Complete!</h3>
        <p className="text-lg">Score: {score}/{Object.keys(getActivityContent().questions || {}).length}</p>
        <p className="text-slate-600">You earned {activity.xp} XP!</p>
      </div>
    </div>
  );

  // Add other render methods for different activity types...
  const renderReadingContent = () => renderDefaultContent();
  const renderPracticeContent = () => renderDefaultContent();
  const renderProjectContent = () => renderDefaultContent();
  const renderDiscussionContent = () => renderDefaultContent();
  const renderPresentationContent = () => renderDefaultContent();

  if (showResults) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <div className="space-y-4">
              <Star className="w-16 h-16 text-yellow-500 mx-auto animate-bounce" />
              <h3 className="text-2xl font-bold">Activity Complete!</h3>
              <p className="text-slate-600">Great job! You earned {activity.xp} XP</p>
              <div className="bg-green-100 p-4 rounded-lg">
                <p className="font-semibold text-green-800">Skills Developed:</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {activity.skills.map((skill) => (
                    <Badge key={skill} variant="outline" className="bg-green-50">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-6 h-6 text-blue-600" />
                <span>{activity.title}</span>
              </CardTitle>
              <div className="flex items-center space-x-4 mt-2 text-sm text-slate-600">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  <span>{formatTime(timeElapsed)}</span>
                </div>
                <Badge variant="outline">{activity.type}</Badge>
                <Badge variant="outline">{activity.difficulty}</Badge>
              </div>
            </div>
            <Button variant="ghost" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-6">
          {!isPlaying && activity.type !== 'lesson' && activity.type !== 'quiz' && activity.type !== 'game' && activity.type !== 'lab' && (
            <div className="text-center mb-6">
              <Button onClick={() => setIsPlaying(true)} size="lg">
                <Play className="w-4 h-4 mr-2" />
                Start Activity
              </Button>
            </div>
          )}
          
          {(isPlaying || activity.type === 'lesson' || activity.type === 'quiz' || activity.type === 'game' || activity.type === 'lab') && 
            renderActivityContent()
          }
        </CardContent>
      </Card>
    </div>
  );
}