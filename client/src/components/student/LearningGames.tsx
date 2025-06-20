import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import HangmanGame from "@/components/games/HangmanGame";
import { Gamepad2, SpellCheck, Search, HelpCircle } from "lucide-react";

export default function LearningGames() {
  const [openGame, setOpenGame] = useState<string | null>(null);

  const games = [
    {
      id: "hangman",
      title: "Hangman",
      description: "Vocabulary building",
      icon: SpellCheck,
      gradient: "from-purple-500 to-pink-500"
    },
    {
      id: "wordsearch",
      title: "Word Search",
      description: "Pattern recognition",
      icon: Search,
      gradient: "from-green-500 to-teal-500"
    },
    {
      id: "quiz",
      title: "Quick Quiz",
      description: "Test knowledge",
      icon: HelpCircle,
      gradient: "from-orange-500 to-red-500"
    }
  ];

  return (
    <>
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Gamepad2 className="w-5 h-5 mr-2" />
            Learning Games
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {games.map((game) => {
              const IconComponent = game.icon;
              return (
                <div
                  key={game.id}
                  className={`bg-gradient-to-br ${game.gradient} rounded-lg p-4 text-white cursor-pointer hover:scale-105 transition-transform`}
                  onClick={() => setOpenGame(game.id)}
                >
                  <IconComponent className="w-8 h-8 mb-2" />
                  <h3 className="font-semibold">{game.title}</h3>
                  <p className="text-sm opacity-90">{game.description}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!openGame} onOpenChange={() => setOpenGame(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {games.find(g => g.id === openGame)?.title || "Game"}
            </DialogTitle>
            <DialogDescription>
              Play educational games to learn while having fun
            </DialogDescription>
          </DialogHeader>
          {openGame === "hangman" && <HangmanGame />}
          {openGame === "wordsearch" && (
            <div className="text-center py-8">
              <Search className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">Word Search game coming soon!</p>
            </div>
          )}
          {openGame === "quiz" && (
            <div className="text-center py-8">
              <HelpCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600">Quick Quiz game coming soon!</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
