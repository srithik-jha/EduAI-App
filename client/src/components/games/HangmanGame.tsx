import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Trophy, Zap } from "lucide-react";

export default function HangmanGame() {
  const [category, setCategory] = useState("science");
  const [currentWord, setCurrentWord] = useState("");
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [gameStatus, setGameStatus] = useState<"playing" | "won" | "lost">("playing");
  const [hint, setHint] = useState("");
  const [score, setScore] = useState(0);
  const { toast } = useToast();

  const maxWrongGuesses = 6;

  // Fetch a new word
  const { data: wordData, refetch: getNewWord, isLoading } = useQuery({
    queryKey: [`/api/games/words/${category}`],
    enabled: !!category
  });

  // Initialize game when word data changes
  useEffect(() => {
    if (wordData?.word) {
      setCurrentWord(wordData.word.toLowerCase());
      setHint(wordData.hint || "");
      setGuessedLetters([]);
      setWrongGuesses(0);
      setGameStatus("playing");
    }
  }, [wordData]);

  // Check win/lose conditions
  useEffect(() => {
    if (!currentWord) return;

    const wordLetters = currentWord.split("").filter(letter => letter.match(/[a-zA-Z]/));
    const guessedWordLetters = wordLetters.filter(letter => guessedLetters.includes(letter));
    
    if (guessedWordLetters.length === wordLetters.length) {
      setGameStatus("won");
      setScore(prev => prev + 10);
      toast({
        title: "Congratulations! 🎉",
        description: `You guessed "${currentWord}" correctly! +10 points`,
      });
    } else if (wrongGuesses >= maxWrongGuesses) {
      setGameStatus("lost");
      toast({
        title: "Game Over",
        description: `The word was "${currentWord}". Try again!`,
        variant: "destructive"
      });
    }
  }, [guessedLetters, wrongGuesses, currentWord, toast]);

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
              {hint && (
                <p className="text-sm text-slate-600">
                  <strong>Hint:</strong> {hint}
                </p>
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
          <h3 className="font-semibold text-slate-800">Select a letter:</h3>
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
            <Card className={`${
              gameStatus === "won" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
            }`}>
              <CardContent className="p-4 text-center">
                <div className={`text-lg font-bold ${
                  gameStatus === "won" ? "text-green-700" : "text-red-700"
                }`}>
                  {gameStatus === "won" ? "🎉 You Won!" : "💀 Game Over"}
                </div>
                <p className="text-sm text-slate-600 mt-1">
                  The word was: <strong>{currentWord.toUpperCase()}</strong>
                </p>
                <Button 
                  onClick={startNewGame}
                  className="mt-3 bg-edu-blue hover:bg-edu-blue/90 text-white"
                  disabled={isLoading}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                  New Game
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Game Instructions */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <h4 className="font-semibold text-blue-800 mb-2">How to Play:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Guess letters to reveal the hidden word</li>
                <li>• Each wrong guess adds a part to the hangman</li>
                <li>• Win by guessing the word before completion</li>
                <li>• Earn points for each correct word!</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Start New Game Button (when no game active) */}
      {!currentWord && (
        <div className="text-center">
          <Button 
            onClick={startNewGame}
            className="bg-edu-green hover:bg-edu-green/90 text-white px-8 py-3"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              "Start New Game"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
