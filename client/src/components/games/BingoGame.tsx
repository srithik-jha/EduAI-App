import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const mathTerms = [
  { term: "Area", definition: "Space inside a shape" },
  { term: "Perimeter", definition: "Distance around a shape" },
  { term: "Radius", definition: "Distance from center to edge of circle" },
  { term: "Diameter", definition: "Distance across a circle through center" },
  { term: "Hypotenuse", definition: "Longest side of right triangle" },
  { term: "Vertex", definition: "Corner point of a shape" },
  { term: "Acute", definition: "Angle less than 90 degrees" },
  { term: "Obtuse", definition: "Angle greater than 90 degrees" },
  { term: "Parallel", definition: "Lines that never intersect" },
  { term: "Perpendicular", definition: "Lines that meet at 90 degrees" },
  { term: "Fraction", definition: "Part of a whole number" },
  { term: "Decimal", definition: "Number with a decimal point" },
  { term: "Integer", definition: "Whole number including negatives" },
  { term: "Prime", definition: "Number divisible only by 1 and itself" },
  { term: "Factor", definition: "Number that divides evenly into another" },
  { term: "Multiple", definition: "Result of multiplying by whole numbers" },
  { term: "Sum", definition: "Result of addition" },
  { term: "Product", definition: "Result of multiplication" },
  { term: "Quotient", definition: "Result of division" },
  { term: "Difference", definition: "Result of subtraction" },
  { term: "Equation", definition: "Mathematical statement with equals sign" },
  { term: "Variable", definition: "Letter representing unknown number" },
  { term: "Coefficient", definition: "Number multiplied by variable" },
  { term: "Exponent", definition: "Shows how many times to multiply" },
  { term: "Polygon", definition: "Closed shape with straight sides" }
];

export default function BingoGame() {
  const [bingoCard, setBingoCard] = useState<string[][]>([]);
  const [markedCells, setMarkedCells] = useState<boolean[][]>([]);
  const [currentDefinition, setCurrentDefinition] = useState("");
  const [currentTerm, setCurrentTerm] = useState("");
  const [calledTerms, setCalledTerms] = useState<string[]>([]);
  const [gameWon, setGameWon] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    generateBingoCard();
  }, []);

  const generateBingoCard = () => {
    const shuffled = [...mathTerms].sort(() => Math.random() - 0.5);
    const card: string[][] = [];
    const marked: boolean[][] = [];
    
    for (let i = 0; i < 5; i++) {
      card[i] = [];
      marked[i] = [];
      for (let j = 0; j < 5; j++) {
        if (i === 2 && j === 2) {
          card[i][j] = "FREE";
          marked[i][j] = true;
        } else {
          card[i][j] = shuffled[i * 5 + j]?.term || "";
          marked[i][j] = false;
        }
      }
    }
    
    setBingoCard(card);
    setMarkedCells(marked);
    setGameWon(false);
    setCalledTerms([]);
    setScore(0);
    callNextTerm();
  };

  const callNextTerm = () => {
    const availableTerms = mathTerms.filter(term => !calledTerms.includes(term.term));
    if (availableTerms.length > 0) {
      const randomTerm = availableTerms[Math.floor(Math.random() * availableTerms.length)];
      setCurrentTerm(randomTerm.term);
      setCurrentDefinition(randomTerm.definition);
    }
  };

  const markCell = (row: number, col: number) => {
    if (bingoCard[row][col] === currentTerm && !markedCells[row][col]) {
      const newMarked = [...markedCells];
      newMarked[row][col] = true;
      setMarkedCells(newMarked);
      setCalledTerms([...calledTerms, currentTerm]);
      setScore(score + 10);
      
      setTimeout(() => {
        checkForWin(newMarked);
        callNextTerm();
      }, 500);
    }
  };

  const checkForWin = (marked: boolean[][]) => {
    // Check rows
    for (let i = 0; i < 5; i++) {
      if (marked[i].every(cell => cell)) {
        setGameWon(true);
        return;
      }
    }
    
    // Check columns
    for (let j = 0; j < 5; j++) {
      if (marked.every(row => row[j])) {
        setGameWon(true);
        return;
      }
    }
    
    // Check diagonals
    if (marked.every((row, i) => row[i]) || marked.every((row, i) => row[4 - i])) {
      setGameWon(true);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Math Bingo</h2>
        <p className="text-slate-600">Listen to the definition and mark the correct term!</p>
        <div className="flex justify-center gap-4 mt-4">
          <Badge variant="outline">Score: {score}</Badge>
          <Badge variant="outline">Terms Called: {calledTerms.length}</Badge>
        </div>
      </div>

      {gameWon ? (
        <div className="text-center space-y-4">
          <h3 className="text-3xl font-bold text-green-600">BINGO!</h3>
          <p className="text-lg">Congratulations! You won with a score of {score} points!</p>
          <Button onClick={generateBingoCard} className="bg-green-600 hover:bg-green-700">
            Play Again
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Current Definition */}
          <Card>
            <CardHeader>
              <CardTitle>Current Definition</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <p className="text-xl font-semibold text-slate-800">
                  "{currentDefinition}"
                </p>
                <Button onClick={callNextTerm} variant="outline">
                  Skip This Term
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Bingo Card */}
          <Card>
            <CardHeader>
              <CardTitle>Your Bingo Card</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2">
                {bingoCard.map((row, rowIndex) =>
                  row.map((cell, colIndex) => (
                    <button
                      key={`${rowIndex}-${colIndex}`}
                      onClick={() => markCell(rowIndex, colIndex)}
                      className={`aspect-square p-2 text-xs font-medium rounded border-2 transition-all ${
                        markedCells[rowIndex][colIndex]
                          ? "bg-green-500 text-white border-green-600"
                          : "bg-white hover:bg-slate-50 border-slate-300"
                      } ${cell === "FREE" ? "bg-yellow-200 border-yellow-400" : ""}`}
                    >
                      {cell}
                    </button>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recently Called Terms */}
      {calledTerms.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Recently Called Terms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {calledTerms.slice(-10).map((term, index) => (
                <Badge key={index} variant="secondary">
                  {term}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}