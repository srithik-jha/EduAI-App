import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const drawingPrompts = [
  { word: "Photosynthesis", category: "Science", difficulty: "Hard" },
  { word: "Democracy", category: "History", difficulty: "Medium" },
  { word: "Metaphor", category: "English", difficulty: "Medium" },
  { word: "Triangle", category: "Math", difficulty: "Easy" },
  { word: "Revolution", category: "History", difficulty: "Hard" },
  { word: "Fraction", category: "Math", difficulty: "Easy" },
  { word: "Ecosystem", category: "Science", difficulty: "Medium" },
  { word: "Protagonist", category: "English", difficulty: "Medium" },
  { word: "Constitution", category: "History", difficulty: "Hard" },
  { word: "Molecule", category: "Science", difficulty: "Medium" },
  { word: "Simile", category: "English", difficulty: "Easy" },
  { word: "Parallelogram", category: "Math", difficulty: "Medium" },
  { word: "Gravity", category: "Science", difficulty: "Easy" },
  { word: "Renaissance", category: "History", difficulty: "Hard" },
  { word: "Alliteration", category: "English", difficulty: "Medium" }
];

export default function PictionaryGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState(drawingPrompts[0]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameActive, setGameActive] = useState(false);
  const [guess, setGuess] = useState("");
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameActive && timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (gameActive && timeLeft === 0) {
      endRound();
    }
    return () => clearTimeout(timer);
  }, [gameActive, timeLeft]);

  const startGame = () => {
    setGameActive(true);
    setTimeLeft(60);
    setGuess("");
    setShowAnswer(false);
    clearCanvas();
    setCurrentPrompt(drawingPrompts[Math.floor(Math.random() * drawingPrompts.length)]);
  };

  const endRound = () => {
    setGameActive(false);
    setShowAnswer(true);
    
    // Check if guess is correct
    if (guess.toLowerCase().trim() === currentPrompt.word.toLowerCase()) {
      const points = currentPrompt.difficulty === "Easy" ? 10 : 
                   currentPrompt.difficulty === "Medium" ? 20 : 30;
      setScore(score + points + timeLeft); // Bonus for time remaining
    }
    
    setTimeout(() => {
      if (round < 5) {
        setRound(round + 1);
        startGame();
      } else {
        setGameOver(true);
      }
    }, 3000);
  };

  const resetGame = () => {
    setScore(0);
    setRound(1);
    setGameOver(false);
    setShowAnswer(false);
    setGuess("");
    clearCanvas();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!gameActive) return;
    setIsDrawing(true);
    draw(e);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !gameActive) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1e293b";
    
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.beginPath();
      }
    }
  };

  const submitGuess = () => {
    if (guess.trim()) {
      endRound();
    }
  };

  if (gameOver) {
    return (
      <div className="p-6 max-w-2xl mx-auto text-center space-y-6">
        <h2 className="text-3xl font-bold">Game Over!</h2>
        <p className="text-xl">Final Score: {score} points</p>
        <div className="space-y-2">
          <p className="text-lg">
            {score >= 200 ? "Excellent! You're a Pictionary master!" :
             score >= 100 ? "Good job! Keep practicing your drawing skills!" :
             "Nice try! Practice makes perfect!"}
          </p>
        </div>
        <Button onClick={resetGame} className="bg-blue-600 hover:bg-blue-700">
          Play Again
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Educational Pictionary</h2>
        <p className="text-slate-600">Draw the word and guess correctly to earn points!</p>
        <div className="flex justify-center gap-4 mt-4">
          <Badge variant="outline">Round: {round}/5</Badge>
          <Badge variant="outline">Score: {score}</Badge>
          <Badge variant="outline">Time: {timeLeft}s</Badge>
        </div>
      </div>

      {!gameActive && !showAnswer ? (
        <div className="text-center space-y-4">
          <Button onClick={startGame} className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
            {round === 1 ? "Start Game" : "Next Round"}
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Drawing Area */}
          <Card>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>Drawing Area</span>
                {gameActive && (
                  <Button onClick={clearCanvas} variant="outline" size="sm">
                    Clear
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {gameActive && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                  <p className="font-semibold text-blue-800">Draw: {currentPrompt.word}</p>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="secondary">{currentPrompt.category}</Badge>
                    <Badge variant="outline">{currentPrompt.difficulty}</Badge>
                  </div>
                </div>
              )}
              
              <canvas
                ref={canvasRef}
                width={400}
                height={300}
                className="border-2 border-dashed border-slate-300 rounded-lg cursor-crosshair bg-white w-full"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
            </CardContent>
          </Card>

          {/* Guessing Area */}
          <Card>
            <CardHeader>
              <CardTitle>Make Your Guess</CardTitle>
            </CardHeader>
            <CardContent>
              {showAnswer ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-lg font-semibold">The word was:</p>
                    <p className="text-2xl font-bold text-blue-600">{currentPrompt.word}</p>
                    <p className="text-sm text-slate-600 mt-2">{currentPrompt.category} - {currentPrompt.difficulty}</p>
                  </div>
                  
                  <div className="text-center">
                    {guess.toLowerCase().trim() === currentPrompt.word.toLowerCase() ? (
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-green-800 font-semibold">Correct! 🎉</p>
                        <p className="text-sm text-green-600">
                          You earned {(currentPrompt.difficulty === "Easy" ? 10 : 
                                     currentPrompt.difficulty === "Medium" ? 20 : 30) + timeLeft} points!
                        </p>
                      </div>
                    ) : (
                      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <p className="text-red-800 font-semibold">Not quite right</p>
                        <p className="text-sm text-red-600">Your guess: "{guess}"</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : gameActive ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Your Guess:</label>
                    <Input
                      type="text"
                      value={guess}
                      onChange={(e) => setGuess(e.target.value)}
                      placeholder="What is being drawn?"
                      onKeyPress={(e) => e.key === "Enter" && submitGuess()}
                    />
                  </div>
                  <Button 
                    onClick={submitGuess}
                    disabled={!guess.trim()}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Submit Guess
                  </Button>
                </div>
              ) : (
                <div className="text-center text-slate-500">
                  <p>Game not active</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}