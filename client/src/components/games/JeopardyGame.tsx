import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface Question {
  id: string;
  category: string;
  value: number;
  question: string;
  answer: string;
  answered: boolean;
}

const categories = ["Science", "Math", "History", "English", "Geography"];
const values = [100, 200, 300, 400, 500];

const generateQuestions = (): Question[] => {
  const questionBank = {
    Science: [
      { question: "This process allows plants to convert sunlight into energy", answer: "What is photosynthesis?" },
      { question: "The smallest unit of matter", answer: "What is an atom?" },
      { question: "The force that keeps planets in orbit around the sun", answer: "What is gravity?" },
      { question: "The chemical symbol for water", answer: "What is H2O?" },
      { question: "The study of heredity and genes", answer: "What is genetics?" }
    ],
    Math: [
      { question: "The result of adding two numbers together", answer: "What is a sum?" },
      { question: "A polygon with three sides", answer: "What is a triangle?" },
      { question: "The number that appears most frequently in a data set", answer: "What is the mode?" },
      { question: "The distance around a circle", answer: "What is circumference?" },
      { question: "A number that can only be divided by 1 and itself", answer: "What is a prime number?" }
    ],
    History: [
      { question: "The year World War II ended", answer: "What is 1945?" },
      { question: "The first President of the United States", answer: "Who is George Washington?" },
      { question: "The ancient civilization that built the pyramids", answer: "What is Egypt?" },
      { question: "The war fought between the North and South in America", answer: "What is the Civil War?" },
      { question: "The period of renewed interest in art and learning in Europe", answer: "What is the Renaissance?" }
    ],
    English: [
      { question: "A comparison using 'like' or 'as'", answer: "What is a simile?" },
      { question: "The main character in a story", answer: "What is the protagonist?" },
      { question: "Author of 'Romeo and Juliet'", answer: "Who is Shakespeare?" },
      { question: "Words that sound the same but have different meanings", answer: "What are homophones?" },
      { question: "The repetition of initial consonant sounds", answer: "What is alliteration?" }
    ],
    Geography: [
      { question: "The largest continent on Earth", answer: "What is Asia?" },
      { question: "The longest river in the world", answer: "What is the Nile?" },
      { question: "The capital of Australia", answer: "What is Canberra?" },
      { question: "The imaginary line that divides the Earth into hemispheres", answer: "What is the equator?" },
      { question: "The smallest country in the world", answer: "What is Vatican City?" }
    ]
  };

  const questions: Question[] = [];
  categories.forEach(category => {
    values.forEach((value, index) => {
      const questionData = questionBank[category as keyof typeof questionBank][index];
      questions.push({
        id: `${category}-${value}`,
        category,
        value,
        question: questionData.question,
        answer: questionData.answer,
        answered: false
      });
    });
  });

  return questions;
};

export default function JeopardyGame() {
  const [questions, setQuestions] = useState<Question[]>(generateQuestions());
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);

  const handleQuestionSelect = (question: Question) => {
    if (question.answered) return;
    setSelectedQuestion(question);
    setUserAnswer("");
    setShowAnswer(false);
  };

  const submitAnswer = () => {
    if (!selectedQuestion) return;

    setShowAnswer(true);
    
    // Simple answer checking (case-insensitive, ignoring extra words)
    const userAnswerClean = userAnswer.toLowerCase().trim();
    const correctAnswerClean = selectedQuestion.answer.toLowerCase().trim();
    
    const isCorrect = correctAnswerClean.includes(userAnswerClean.replace(/^(what is|who is|what are|who are)\s+/i, '')) ||
                     userAnswerClean.includes(correctAnswerClean.replace(/^(what is|who is|what are|who are)\s+/i, ''));

    if (isCorrect) {
      setScore(prev => prev + selectedQuestion.value);
    } else {
      setScore(prev => prev - selectedQuestion.value);
    }

    // Mark question as answered
    setQuestions(prev => prev.map(q => 
      q.id === selectedQuestion.id ? { ...q, answered: true } : q
    ));

    // Check if game is completed
    const updatedQuestions = questions.map(q => 
      q.id === selectedQuestion.id ? { ...q, answered: true } : q
    );
    
    if (updatedQuestions.every(q => q.answered)) {
      setTimeout(() => setGameCompleted(true), 2000);
    }
  };

  const closeModal = () => {
    setSelectedQuestion(null);
    setShowAnswer(false);
    setUserAnswer("");
  };

  const resetGame = () => {
    setQuestions(generateQuestions());
    setScore(0);
    setGameCompleted(false);
    setSelectedQuestion(null);
    setShowAnswer(false);
    setUserAnswer("");
  };

  if (gameCompleted) {
    return (
      <div className="p-6 max-w-2xl mx-auto text-center space-y-6">
        <h2 className="text-3xl font-bold">Game Complete!</h2>
        <p className="text-xl">Final Score: ${score}</p>
        <div className="space-y-2">
          <p className="text-lg">
            {score >= 2000 ? "Outstanding! You're a Jeopardy champion!" :
             score >= 1000 ? "Great job! You know your facts!" :
             score >= 0 ? "Good effort! Keep studying!" :
             "Don't worry, practice makes perfect!"}
          </p>
        </div>
        <Button onClick={resetGame} className="bg-blue-600 hover:bg-blue-700">
          Play Again
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Educational Jeopardy</h2>
        <p className="text-slate-600">Choose a category and value, then answer in the form of a question!</p>
        <div className="flex justify-center gap-4 mt-4">
          <Badge variant="outline" className="text-lg px-4 py-2">
            Score: ${score}
          </Badge>
          <Badge variant="outline" className="text-lg px-4 py-2">
            Questions Left: {questions.filter(q => !q.answered).length}
          </Badge>
        </div>
      </div>

      {/* Jeopardy Board */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-5 gap-2">
            {/* Category Headers */}
            {categories.map(category => (
              <div
                key={category}
                className="bg-blue-600 text-white p-4 text-center font-bold rounded-lg"
              >
                {category}
              </div>
            ))}

            {/* Question Values */}
            {values.map(value => 
              categories.map(category => {
                const question = questions.find(q => q.category === category && q.value === value);
                return (
                  <button
                    key={`${category}-${value}`}
                    onClick={() => question && handleQuestionSelect(question)}
                    disabled={question?.answered}
                    className={`p-4 text-center font-bold text-2xl rounded-lg transition-colors ${
                      question?.answered
                        ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                        : "bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
                    }`}
                  >
                    {question?.answered ? "✓" : `$${value}`}
                  </button>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Question Modal */}
      <Dialog open={!!selectedQuestion} onOpenChange={closeModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedQuestion?.category} - ${selectedQuestion?.value}
            </DialogTitle>
          </DialogHeader>
          
          {selectedQuestion && (
            <div className="space-y-6">
              {/* Question */}
              <Card>
                <CardContent className="p-6">
                  <p className="text-xl font-semibold text-center">
                    {selectedQuestion.question}
                  </p>
                </CardContent>
              </Card>

              {!showAnswer ? (
                /* Answer Input */
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Your Answer (remember to phrase as a question!):
                    </label>
                    <Input
                      type="text"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      placeholder="What is...? or Who is...?"
                      onKeyPress={(e) => e.key === "Enter" && userAnswer.trim() && submitAnswer()}
                    />
                  </div>
                  <Button 
                    onClick={submitAnswer}
                    disabled={!userAnswer.trim()}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Submit Answer
                  </Button>
                </div>
              ) : (
                /* Show Results */
                <div className="space-y-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center space-y-2">
                        <p className="font-semibold">Correct Answer:</p>
                        <p className="text-lg text-green-600">{selectedQuestion.answer}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center space-y-2">
                        <p className="font-semibold">Your Answer:</p>
                        <p className="text-lg">{userAnswer || "No answer provided"}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="text-center">
                    {selectedQuestion.answer.toLowerCase().includes(userAnswer.toLowerCase().replace(/^(what is|who is|what are|who are)\s+/i, '')) ? (
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-green-800 font-semibold">Correct! +${selectedQuestion.value}</p>
                      </div>
                    ) : (
                      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <p className="text-red-800 font-semibold">Incorrect! -${selectedQuestion.value}</p>
                      </div>
                    )}
                  </div>

                  <Button onClick={closeModal} className="w-full">
                    Continue
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}