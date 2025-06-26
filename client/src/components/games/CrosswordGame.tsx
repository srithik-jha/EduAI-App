import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface CrosswordCell {
  letter: string;
  number?: number;
  isBlack: boolean;
  userInput: string;
  acrossClue?: number;
  downClue?: number;
}

interface Clue {
  number: number;
  clue: string;
  answer: string;
  startRow: number;
  startCol: number;
  direction: "across" | "down";
}

const clues: Clue[] = [
  { number: 1, clue: "Author of Romeo and Juliet", answer: "SHAKESPEARE", startRow: 0, startCol: 0, direction: "across" },
  { number: 2, clue: "Mathematical operation using +", answer: "ADDITION", startRow: 2, startCol: 1, direction: "across" },
  { number: 3, clue: "Planet closest to the sun", answer: "MERCURY", startRow: 4, startCol: 2, direction: "across" },
  { number: 4, clue: "Process plants use to make food", answer: "PHOTOSYNTHESIS", startRow: 6, startCol: 0, direction: "across" },
  { number: 5, clue: "Capital of France", answer: "PARIS", startRow: 0, startCol: 0, direction: "down" },
  { number: 6, clue: "Study of living things", answer: "BIOLOGY", startRow: 1, startCol: 5, direction: "down" },
  { number: 7, clue: "Three-sided polygon", answer: "TRIANGLE", startRow: 0, startCol: 8, direction: "down" }
];

export default function CrosswordGame() {
  const [grid, setGrid] = useState<CrosswordCell[][]>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [selectedDirection, setSelectedDirection] = useState<"across" | "down">("across");
  const [completedClues, setCompletedClues] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);

  useEffect(() => {
    initializeGrid();
  }, []);

  const initializeGrid = () => {
    const newGrid: CrosswordCell[][] = Array(10).fill(null).map(() => 
      Array(12).fill(null).map(() => ({
        letter: "",
        isBlack: true,
        userInput: "",
        number: undefined,
        acrossClue: undefined,
        downClue: undefined
      }))
    );

    // Place clues in the grid
    clues.forEach(clue => {
      const { answer, startRow, startCol, direction, number } = clue;
      
      for (let i = 0; i < answer.length; i++) {
        const row = direction === "across" ? startRow : startRow + i;
        const col = direction === "across" ? startCol + i : startCol;
        
        if (row < 10 && col < 12) {
          newGrid[row][col].letter = answer[i];
          newGrid[row][col].isBlack = false;
          
          if (i === 0) {
            newGrid[row][col].number = number;
          }
          
          if (direction === "across") {
            newGrid[row][col].acrossClue = number;
          } else {
            newGrid[row][col].downClue = number;
          }
        }
      }
    });

    setGrid(newGrid);
  };

  const handleCellClick = (row: number, col: number) => {
    if (grid[row][col].isBlack) return;
    
    setSelectedCell({ row, col });
    
    // Toggle direction if clicking the same cell
    if (selectedCell?.row === row && selectedCell?.col === col) {
      setSelectedDirection(selectedDirection === "across" ? "down" : "across");
    }
  };

  const handleInputChange = (row: number, col: number, value: string) => {
    if (value.length > 1) return; // Only allow single characters
    
    const newGrid = [...grid];
    newGrid[row][col].userInput = value.toUpperCase();
    setGrid(newGrid);
    
    // Check if any clues are completed
    checkCompletedClues(newGrid);
    
    // Move to next cell
    if (value && selectedCell) {
      moveToNextCell(row, col);
    }
  };

  const moveToNextCell = (row: number, col: number) => {
    const direction = selectedDirection;
    const nextRow = direction === "across" ? row : row + 1;
    const nextCol = direction === "across" ? col + 1 : col;
    
    if (nextRow < 10 && nextCol < 12 && !grid[nextRow][nextCol].isBlack) {
      setSelectedCell({ row: nextRow, col: nextCol });
    }
  };

  const checkCompletedClues = (currentGrid: CrosswordCell[][]) => {
    const newCompletedClues: number[] = [];
    
    clues.forEach(clue => {
      const { answer, startRow, startCol, direction, number } = clue;
      let isComplete = true;
      
      for (let i = 0; i < answer.length; i++) {
        const row = direction === "across" ? startRow : startRow + i;
        const col = direction === "across" ? startCol + i : startCol;
        
        if (currentGrid[row][col].userInput !== answer[i]) {
          isComplete = false;
          break;
        }
      }
      
      if (isComplete && !completedClues.includes(number)) {
        newCompletedClues.push(number);
        setScore(prev => prev + answer.length * 10);
      }
    });
    
    if (newCompletedClues.length > 0) {
      setCompletedClues(prev => [...prev, ...newCompletedClues]);
    }
    
    // Check if game is completed
    if (completedClues.length + newCompletedClues.length === clues.length) {
      setGameCompleted(true);
    }
  };

  const resetGame = () => {
    initializeGrid();
    setCompletedClues([]);
    setScore(0);
    setGameCompleted(false);
    setSelectedCell(null);
  };

  const getCurrentClue = () => {
    if (!selectedCell) return null;
    
    const cell = grid[selectedCell.row][selectedCell.col];
    const clueNumber = selectedDirection === "across" ? cell.acrossClue : cell.downClue;
    
    return clues.find(clue => clue.number === clueNumber && clue.direction === selectedDirection);
  };

  const currentClue = getCurrentClue();

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Educational Crossword</h2>
        <p className="text-slate-600">Fill in the crossword using your knowledge!</p>
        <div className="flex justify-center gap-4 mt-4">
          <Badge variant="outline">Score: {score}</Badge>
          <Badge variant="outline">Completed: {completedClues.length}/{clues.length}</Badge>
        </div>
      </div>

      {gameCompleted ? (
        <div className="text-center space-y-4">
          <h3 className="text-3xl font-bold text-green-600">Congratulations!</h3>
          <p className="text-lg">You completed the crossword with a score of {score} points!</p>
          <Button onClick={resetGame} className="bg-green-600 hover:bg-green-700">
            Play Again
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Crossword Grid */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Crossword Puzzle</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-12 gap-1 max-w-2xl mx-auto">
                  {grid.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        className={`aspect-square relative border ${
                          cell.isBlack
                            ? "bg-slate-800"
                            : selectedCell?.row === rowIndex && selectedCell?.col === colIndex
                            ? "bg-blue-200 border-blue-400"
                            : "bg-white border-slate-300 cursor-pointer hover:bg-slate-50"
                        }`}
                        onClick={() => handleCellClick(rowIndex, colIndex)}
                      >
                        {!cell.isBlack && (
                          <>
                            {cell.number && (
                              <span className="absolute top-0 left-0 text-xs font-bold leading-none p-1">
                                {cell.number}
                              </span>
                            )}
                            <Input
                              value={cell.userInput}
                              onChange={(e) => handleInputChange(rowIndex, colIndex, e.target.value)}
                              className="w-full h-full border-0 text-center text-lg font-bold p-0 bg-transparent"
                              maxLength={1}
                            />
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Clues */}
          <div className="space-y-4">
            {/* Current Clue */}
            {currentClue && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Current Clue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Badge variant="outline">{currentClue.number} {currentClue.direction}</Badge>
                    <p className="font-medium">{currentClue.clue}</p>
                    <p className="text-sm text-slate-600">
                      {currentClue.answer.length} letters
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* All Clues */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Clues</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Across</h4>
                  <div className="space-y-1">
                    {clues.filter(clue => clue.direction === "across").map(clue => (
                      <div
                        key={`across-${clue.number}`}
                        className={`text-sm p-2 rounded ${
                          completedClues.includes(clue.number)
                            ? "bg-green-50 text-green-800 line-through"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <span className="font-medium">{clue.number}.</span> {clue.clue}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Down</h4>
                  <div className="space-y-1">
                    {clues.filter(clue => clue.direction === "down").map(clue => (
                      <div
                        key={`down-${clue.number}`}
                        className={`text-sm p-2 rounded ${
                          completedClues.includes(clue.number)
                            ? "bg-green-50 text-green-800 line-through"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <span className="font-medium">{clue.number}.</span> {clue.clue}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button onClick={resetGame} variant="outline" className="w-full">
              Reset Game
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}