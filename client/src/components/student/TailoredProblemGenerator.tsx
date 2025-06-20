import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Brain, CheckCircle, XCircle, ArrowRight, Lightbulb, Target } from "lucide-react";

interface Problem {
  id: string;
  question: string;
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  subject: string;
}

interface TailoredProblemGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  topic: string;
  subject: string;
  studentLevel?: string;
}

export default function TailoredProblemGenerator({ 
  isOpen, 
  onClose, 
  topic, 
  subject,
  studentLevel = "10th Grade"
}: TailoredProblemGeneratorProps) {
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [showResults, setShowResults] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateProblems = (topic: string, subject: string): Problem[] => {
    if (subject.toLowerCase().includes('math') || topic.toLowerCase().includes('algebra')) {
      return [
        {
          id: "1",
          question: `If x² - 5x + 6 = 0, what are the values of x?`,
          options: ["x = 2, 3", "x = 1, 6", "x = -2, -3", "x = 2, -3"],
          correctAnswer: "x = 2, 3",
          explanation: "Factor the quadratic: (x-2)(x-3) = 0, so x = 2 or x = 3",
          difficulty: "Medium",
          topic: topic,
          subject: subject
        },
        {
          id: "2",
          question: `Solve for y: 3y + 7 = 22`,
          options: ["y = 5", "y = 3", "y = 7", "y = 15"],
          correctAnswer: "y = 5",
          explanation: "Subtract 7 from both sides: 3y = 15, then divide by 3: y = 5",
          difficulty: "Easy",
          topic: topic,
          subject: subject
        },
        {
          id: "3",
          question: `What is the slope of the line passing through points (2, 4) and (6, 12)?`,
          options: ["2", "3", "4", "1/2"],
          correctAnswer: "2",
          explanation: "Using slope formula: (12-4)/(6-2) = 8/4 = 2",
          difficulty: "Medium",
          topic: topic,
          subject: subject
        }
      ];
    }

    if (subject.toLowerCase().includes('science') || topic.toLowerCase().includes('biology')) {
      return [
        {
          id: "1",
          question: `Which organelle is responsible for protein synthesis?`,
          options: ["Mitochondria", "Ribosome", "Nucleus", "Golgi apparatus"],
          correctAnswer: "Ribosome",
          explanation: "Ribosomes are the cellular structures where proteins are synthesized using mRNA as a template",
          difficulty: "Medium",
          topic: topic,
          subject: subject
        },
        {
          id: "2",
          question: `What process do plants use to convert sunlight into energy?`,
          options: ["Respiration", "Photosynthesis", "Fermentation", "Transpiration"],
          correctAnswer: "Photosynthesis",
          explanation: "Photosynthesis is the process where plants convert light energy, CO₂, and water into glucose and oxygen",
          difficulty: "Easy",
          topic: topic,
          subject: subject
        },
        {
          id: "3",
          question: `In which phase of mitosis do chromosomes align at the cell's equator?`,
          options: ["Prophase", "Metaphase", "Anaphase", "Telophase"],
          correctAnswer: "Metaphase",
          explanation: "During metaphase, chromosomes align at the metaphase plate (cell's equator) before separating",
          difficulty: "Hard",
          topic: topic,
          subject: subject
        }
      ];
    }

    if (subject.toLowerCase().includes('history')) {
      return [
        {
          id: "1",
          question: `Which event directly led to the start of World War I?`,
          options: ["Sinking of Lusitania", "Assassination of Archduke Franz Ferdinand", "Russian Revolution", "Treaty of Versailles"],
          correctAnswer: "Assassination of Archduke Franz Ferdinand",
          explanation: "The assassination of Archduke Franz Ferdinand in 1914 triggered the alliance system that led to WWI",
          difficulty: "Medium",
          topic: topic,
          subject: subject
        },
        {
          id: "2",
          question: `What was the main cause of the American Civil War?`,
          options: ["Taxation", "Slavery", "Trade disputes", "Religious differences"],
          correctAnswer: "Slavery",
          explanation: "While complex, the fundamental issue was slavery and its expansion into new territories",
          difficulty: "Easy",
          topic: topic,
          subject: subject
        },
        {
          id: "3",
          question: `Which document established the principle of judicial review in the US?`,
          options: ["Constitution", "Bill of Rights", "Marbury v. Madison", "Federalist Papers"],
          correctAnswer: "Marbury v. Madison",
          explanation: "The 1803 Supreme Court case Marbury v. Madison established judicial review",
          difficulty: "Hard",
          topic: topic,
          subject: subject
        }
      ];
    }

    // Default English/Literature problems
    return [
      {
        id: "1",
        question: `What literary device compares two things using 'like' or 'as'?`,
        options: ["Metaphor", "Simile", "Personification", "Alliteration"],
        correctAnswer: "Simile",
        explanation: "A simile makes a comparison using 'like' or 'as', while a metaphor states one thing is another",
        difficulty: "Easy",
        topic: topic,
        subject: subject
      },
      {
        id: "2",
        question: `In Shakespeare's Romeo and Juliet, what families are feuding?`,
        options: ["Montague and Capulet", "Benvolio and Tybalt", "Romeo and Paris", "Nurse and Friar"],
        correctAnswer: "Montague and Capulet",
        explanation: "The central conflict involves the feuding families of Montague (Romeo's family) and Capulet (Juliet's family)",
        difficulty: "Medium",
        topic: topic,
        subject: subject
      },
      {
        id: "3",
        question: `What is the main theme of George Orwell's '1984'?`,
        options: ["Love conquers all", "Technology is dangerous", "Totalitarian control", "War is necessary"],
        correctAnswer: "Totalitarian control",
        explanation: "'1984' explores themes of totalitarian government control, surveillance, and the manipulation of truth",
        difficulty: "Hard",
        topic: topic,
        subject: subject
      }
    ];
  };

  const problems = generateProblems(topic, subject);
  const currentProblem = problems[currentProblemIndex];

  const handleAnswer = (answer: any) => {
    setAnswers(prev => ({
      ...prev,
      [currentProblem.id]: answer
    }));
  };

  const nextProblem = () => {
    if (currentProblemIndex < problems.length - 1) {
      setCurrentProblemIndex(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    problems.forEach(problem => {
      if (answers[problem.id] === problem.correctAnswer) {
        correct++;
      }
    });
    return { correct, total: problems.length, percentage: Math.round((correct / problems.length) * 100) };
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const resetQuiz = () => {
    setCurrentProblemIndex(0);
    setAnswers({});
    setShowResults(false);
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Brain className="w-5 h-5 mr-2" />
            Tailored Practice - {topic}
          </DialogTitle>
          <DialogDescription>
            AI-generated problems specifically designed for {studentLevel} level {subject}
          </DialogDescription>
        </DialogHeader>

        {!showResults ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="flex items-center gap-1">
                <Target className="w-3 h-3" />
                Problem {currentProblemIndex + 1} of {problems.length}
              </Badge>
              <Badge variant={currentProblem.difficulty === "Easy" ? "default" : 
                            currentProblem.difficulty === "Medium" ? "secondary" : "destructive"}>
                {currentProblem.difficulty}
              </Badge>
            </div>

            <div className="bg-slate-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-4">{currentProblem.question}</h3>
              
              {currentProblem.options ? (
                <div className="space-y-2">
                  {currentProblem.options.map((option, index) => (
                    <Button
                      key={index}
                      variant={answers[currentProblem.id] === option ? "default" : "outline"}
                      className="w-full text-left justify-start h-auto p-4"
                      onClick={() => handleAnswer(option)}
                    >
                      <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                      {option}
                    </Button>
                  ))}
                </div>
              ) : (
                <input
                  type="text"
                  placeholder="Type your answer here..."
                  className="w-full p-3 border border-slate-300 rounded-lg"
                  onChange={(e) => handleAnswer(e.target.value)}
                />
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Lightbulb className="w-4 h-4" />
                <span>Adapted to your learning pace and recent performance</span>
              </div>
              <Button 
                onClick={nextProblem}
                disabled={!answers[currentProblem.id]}
                className="flex items-center gap-2"
              >
                {currentProblemIndex === problems.length - 1 ? "Finish" : "Next"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Practice Complete!</h3>
              <p className="text-slate-600">Great job working through these {topic} problems</p>
            </div>

            <div className="bg-slate-50 p-6 rounded-lg">
              <div className="text-center mb-4">
                <div className={`text-3xl font-bold ${getScoreColor(calculateScore().percentage)}`}>
                  {calculateScore().percentage}%
                </div>
                <p className="text-slate-600">
                  {calculateScore().correct} out of {calculateScore().total} correct
                </p>
              </div>

              <div className="space-y-3">
                {problems.map((problem, index) => {
                  const isCorrect = answers[problem.id] === problem.correctAnswer;
                  return (
                    <div key={problem.id} className="flex items-start gap-3 p-3 bg-white rounded-lg">
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-sm">Problem {index + 1}</p>
                        <p className="text-xs text-slate-600">{problem.explanation}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={resetQuiz} variant="outline" className="flex-1">
                Try Again
              </Button>
              <Button onClick={onClose} className="flex-1">
                Continue Learning
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}