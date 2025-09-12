import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Trophy, Zap, Lightbulb, Target, Clock } from "lucide-react";

interface WordData {
  word: string;
  hint?: string;
  category?: string;
  difficulty?: string;
}

interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  bestStreak: number;
  totalScore: number;
}

interface HangmanGameProps {
  words?: string[];
  onComplete?: (score: number) => void;
}

export default function HangmanGame({ words, onComplete }: HangmanGameProps) {
  const [category, setCategory] = useState("science");
  const [currentWord, setCurrentWord] = useState("");
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [gameStatus, setGameStatus] = useState<"playing" | "won" | "lost">("playing");
  const [hint, setHint] = useState("");
  const [score, setScore] = useState(0);
  const [gameStats, setGameStats] = useState<GameStats>({
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalScore: 0
  });
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const { toast } = useToast();

  const maxWrongGuesses = 6;

  // Fetch a new word
  const { data: wordData, refetch: getNewWord, isLoading } = useQuery<WordData>({
    queryKey: [words ? `custom-words` : `/api/games/words/${category}`],
    enabled: words ? true : !!category,
    queryFn: async () => {
      if (words && words.length > 0) {
        // Use provided words
        const randomWord = words[Math.floor(Math.random() * words.length)];
        return { word: randomWord };
      } else {
        // Simulate API call with mock data
        await new Promise(resolve => setTimeout(resolve, 500));
  const wordDatabase = {
    science: [
      { word: "photosynthesis", hint: "Plants use this process to make food", category: "Biology" },
      { word: "molecule", hint: "The smallest unit of a chemical compound", category: "Chemistry" },
      { word: "gravity", hint: "This force keeps us on the ground", category: "Physics" },
      { word: "ecosystem", hint: "A community of living organisms and their environment", category: "Biology" },
      { word: "atom", hint: "The basic unit of matter", category: "Chemistry" }
    ],
    math: [
      { word: "fraction", hint: "A part of a whole number", category: "Arithmetic" },
      { word: "equation", hint: "A mathematical statement with an equals sign", category: "Algebra" },
      { word: "triangle", hint: "A three-sided polygon", category: "Geometry" },
      { word: "percent", hint: "A number out of 100", category: "Arithmetic" },
      { word: "variable", hint: "A letter that represents an unknown number", category: "Algebra" }
    ],
    history: [
      { word: "democracy", hint: "A system of government by the people", category: "Government" },
      { word: "revolution", hint: "A sudden change in government or social order", category: "Politics" },
      { word: "civilization", hint: "An advanced stage of human society", category: "Society" },
      { word: "monarchy", hint: "A government ruled by a king or queen", category: "Government" },
      { word: "empire", hint: "A group of countries ruled by one leader", category: "Politics" }
    ]
  };
        const wordsArr = wordDatabase[category as keyof typeof wordDatabase] || wordDatabase.science;
        const randomWord = wordsArr[Math.floor(Math.random() * wordsArr.length)];
      return randomWord;
      }
    }
  });

  // Initialize game when word data changes
  useEffect(() => {
    if (wordData && wordData.word) {
      setCurrentWord(wordData.word.toLowerCase());
      setHint(wordData.hint || "");
      setGuessedLetters([]);
      setWrongGuesses(0);
      setGameStatus("playing");
      setShowHint(false);
      setTimeLeft(300);
      setIsTimerRunning(true);
    }
  }, [wordData]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timeLeft > 0 && gameStatus === "playing") {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setGameStatus("lost");
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft, gameStatus]);

  // Check win/lose conditions
  useEffect(() => {
    if (!currentWord) return;

    const wordLetters = currentWord.split("").filter(letter => letter.match(/[a-zA-Z]/));
    const guessedWordLetters = wordLetters.filter(letter => guessedLetters.includes(letter));
    
    if (guessedWordLetters.length === wordLetters.length) {
      setGameStatus("won");
      setIsTimerRunning(false);
      const timeBonus = Math.floor(timeLeft / 10);
      const wrongGuessPenalty = wrongGuesses * 5;
      const finalScore = Math.max(10 + timeBonus - wrongGuessPenalty, 5);
      setScore(prev => prev + finalScore);
      
      // Update stats
      setGameStats(prev => ({
        ...prev,
        gamesPlayed: prev.gamesPlayed + 1,
        gamesWon: prev.gamesWon + 1,
        currentStreak: prev.currentStreak + 1,
        bestStreak: Math.max(prev.bestStreak, prev.currentStreak + 1),
        totalScore: prev.totalScore + finalScore
      }));

      toast({
        title: "Congratulations! 🎉",
        description: `You guessed "${currentWord}" correctly! +${finalScore} points`,
      });
      if (onComplete) onComplete(finalScore);
    } else if (wrongGuesses >= maxWrongGuesses) {
      setGameStatus("lost");
      setIsTimerRunning(false);
      setGameStats(prev => ({
        ...prev,
        gamesPlayed: prev.gamesPlayed + 1,
        currentStreak: 0
      }));
      toast({
        title: "Game Over",
        description: `The word was "${currentWord}". Try again!`,
        variant: "destructive"
      });
      if (onComplete) onComplete(0);
    }
  }, [guessedLetters, wrongGuesses, currentWord, timeLeft, toast, onComplete]);

  const guessLetter = (letter: string) => {
    if (guessedLetters.includes(letter) || gameStatus !== "playing") return;

    const newGuessedLetters = [...guessedLetters, letter];
    setGuessedLetters(newGuessedLetters);

    if (!currentWord.includes(letter)) {
      setWrongGuesses(prev => prev + 1);
    }
  };

  const startNewGame = () => {
    getNewWord();
  };

  const getDisplayWord = () => {
    if (!currentWord) return "";
    return currentWord
      .split("")
      .map(letter => {
        if (letter.match(/[a-zA-Z]/)) {
          return guessedLetters.includes(letter) ? letter.toUpperCase() : "_";
        }
        return letter; // Keep spaces and other characters
      })
      .join(" ");
  };

  const renderHangman = () => {
    const parts = [
      "  +---+",
      "  |   |",
      wrongGuesses > 0 ? "  O   |" : "      |",
      wrongGuesses > 2 ? " /|\\  |" : wrongGuesses > 1 ? " /|   |" : "  |   |",
      wrongGuesses > 4 ? " / \\  |" : wrongGuesses > 3 ? " /    |" : "      |",
      "      |",
      "========="
    ];
    
    return (
      <pre className="text-sm font-mono text-slate-600 bg-slate-100 p-4 rounded-lg">
        {parts.join("\n")}
      </pre>
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <div className="space-y-6">
      {/* Game Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <span className="font-semibold">Score: {score}</span>
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <Zap className="w-3 h-3" />
            {category.charAt(0).toUpperCase() + category.slice(1)} Terms
          </Badge>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-red-500" />
            <span className="font-mono">{formatTime(timeLeft)}</span>
          </div>
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="science">Science</SelectItem>
            <SelectItem value="math">Math</SelectItem>
            <SelectItem value="history">History</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Game Area */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Left side - Hangman and word */}
        <div className="space-y-4">
          {renderHangman()}
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-mono font-bold text-slate-800 mb-2 tracking-wider">
                {getDisplayWord()}
              </div>
              {hint && showHint && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Lightbulb className="w-4 h-4 text-blue-500" />
                    <span className="font-medium text-blue-800">Hint:</span>
                  </div>
                  <p className="text-sm text-blue-700">{hint}</p>
                </div>
              )}
              <div className="mt-4 flex justify-between items-center text-sm">
                <span className="text-slate-600">
                  Wrong guesses: {wrongGuesses} / {maxWrongGuesses}
                </span>
                <span className="text-slate-600">
                  Letters used: {guessedLetters.length}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right side - Letter selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Select a letter:</h3>
            {!showHint && hint && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowHint(true)}
                className="flex items-center gap-1"
              >
                <Lightbulb className="w-3 h-3" />
                Show Hint
              </Button>
            )}
          </div>
          
          <div className="grid grid-cols-6 gap-2">
            {alphabet.map(letter => {
              const isGuessed = guessedLetters.includes(letter.toLowerCase());
              const isCorrect = isGuessed && currentWord.includes(letter.toLowerCase());
              const isWrong = isGuessed && !currentWord.includes(letter.toLowerCase());
              
              return (
                <Button
                  key={letter}
                  variant={isGuessed ? "secondary" : "outline"}
                  size="sm"
                  className={`aspect-square p-0 ${
                    isCorrect ? "bg-green-100 text-green-700 border-green-300" :
                    isWrong ? "bg-red-100 text-red-700 border-red-300" :
                    ""
                  }`}
                  onClick={() => guessLetter(letter.toLowerCase())}
                  disabled={isGuessed || gameStatus !== "playing" || isLoading}
                >
                  {letter}
                </Button>
              );
            })}
          </div>

          {/* Game Status */}
          {gameStatus !== "playing" && (
            <Card className="mt-4">
              <CardContent className="p-4 text-center">
                <h4 className="font-semibold text-lg mb-2">
                  {gameStatus === "won" ? "🎉 You Won!" : "😔 Game Over"}
                </h4>
                <p className="text-slate-600 mb-4">
                  {gameStatus === "won" 
                    ? `You guessed "${currentWord}" correctly!` 
                    : `The word was "${currentWord}"`
                  }
                </p>
                <Button onClick={startNewGame} className="w-full">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Play Again
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Game Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Game Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{gameStats.gamesPlayed}</div>
              <div className="text-sm text-slate-600">Games Played</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{gameStats.gamesWon}</div>
              <div className="text-sm text-slate-600">Games Won</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{gameStats.currentStreak}</div>
              <div className="text-sm text-slate-600">Current Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{gameStats.bestStreak}</div>
              <div className="text-sm text-slate-600">Best Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{gameStats.totalScore}</div>
              <div className="text-sm text-slate-600">Total Score</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
