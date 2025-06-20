import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import HangmanGame from "@/components/games/HangmanGame";
import { Gamepad2, SpellCheck, Search, HelpCircle, Grid3X3, Calendar, Feather, PenTool } from "lucide-react";

export default function LearningGames() {
  const [openGame, setOpenGame] = useState<string | null>(null);

  const games = [
    {
      id: "hangman",
      title: "Educational Hangman",
      description: "Learn vocabulary while playing the classic word game",
      icon: SpellCheck,
      gradient: "from-purple-500 to-pink-500",
      subjects: ["Science", "Math", "History", "English"]
    },
    {
      id: "bingo",
      title: "Learning Bingo",
      description: "Mark correct answers on your bingo card",
      icon: Gamepad2,
      gradient: "from-blue-500 to-cyan-500",
      subjects: ["Math", "Science", "History"]
    },
    {
      id: "pictionary",
      title: "Subject Pictionary",
      description: "Draw and guess concepts from your studies",
      icon: PenTool,
      gradient: "from-pink-500 to-rose-500",
      subjects: ["History", "Science", "English", "Art"]
    },
    {
      id: "wordsearch",
      title: "Word Search",
      description: "Find hidden words related to your subjects",
      icon: Search,
      gradient: "from-green-500 to-teal-500",
      subjects: ["English", "History", "Science"]
    },
    {
      id: "crossword",
      title: "Educational Crossword",
      description: "Solve clues using your subject knowledge",
      icon: Grid3X3,
      gradient: "from-indigo-500 to-purple-500",
      subjects: ["English", "History", "Science", "Math"]
    },
    {
      id: "jeopardy",
      title: "Classroom Jeopardy",
      description: "Answer in the form of a question!",
      icon: HelpCircle,
      gradient: "from-orange-500 to-red-500",
      subjects: ["Math", "Science", "History", "English", "Geography"]
    },
    {
      id: "timeline",
      title: "History Timeline",
      description: "Arrange historical events in chronological order",
      icon: Calendar,
      gradient: "from-amber-500 to-orange-500",
      subjects: ["History", "Social Studies"]
    },
    {
      id: "poetry",
      title: "Poetry Builder",
      description: "Create poems using literary devices",
      icon: Feather,
      gradient: "from-violet-500 to-purple-500",
      subjects: ["English", "Literature", "Creative Writing"]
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
          {openGame === "bingo" && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold mb-2">Math Bingo</h3>
                <p className="text-slate-600">Solve problems to mark your card!</p>
              </div>
              <div className="grid grid-cols-5 gap-2 max-w-md mx-auto">
                {Array.from({length: 25}, (_, i) => (
                  <div key={i} className="aspect-square border-2 border-slate-300 rounded flex items-center justify-center bg-white hover:bg-blue-50 cursor-pointer">
                    {i === 12 ? "FREE" : Math.floor(Math.random() * 20) + 1}
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="font-medium">Current Problem:</p>
                <p className="text-lg">What is 15 × 7?</p>
              </div>
            </div>
          )}
          {openGame === "pictionary" && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold mb-2">History Pictionary</h3>
                <p className="text-slate-600">Draw the concept and let others guess!</p>
              </div>
              <div className="border-2 border-dashed border-slate-300 h-64 rounded-lg flex items-center justify-center mb-4">
                <p className="text-slate-500">Drawing area - Revolutionary War</p>
              </div>
              <div className="flex gap-2 justify-center">
                <button className="px-4 py-2 bg-blue-500 text-white rounded">Pencil</button>
                <button className="px-4 py-2 bg-green-500 text-white rounded">Eraser</button>
                <button className="px-4 py-2 bg-red-500 text-white rounded">Clear</button>
              </div>
            </div>
          )}
          {openGame === "wordsearch" && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold mb-2">Science Word Search</h3>
                <p className="text-slate-600">Find these words: MOLECULE, ATOM, PROTON</p>
              </div>
              <div className="grid grid-cols-10 gap-1 max-w-md mx-auto text-xs">
                {Array.from({length: 100}, (_, i) => (
                  <div key={i} className="aspect-square border border-slate-300 flex items-center justify-center bg-white hover:bg-yellow-100 cursor-pointer">
                    {String.fromCharCode(65 + Math.floor(Math.random() * 26))}
                  </div>
                ))}
              </div>
            </div>
          )}
          {openGame === "crossword" && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold mb-2">Literature Crossword</h3>
                <p className="text-slate-600">Complete the crossword using literary terms</p>
              </div>
              <div className="grid grid-cols-8 gap-1 max-w-sm mx-auto">
                {Array.from({length: 64}, (_, i) => (
                  <div key={i} className={`aspect-square border ${Math.random() > 0.7 ? 'bg-slate-800' : 'bg-white border-slate-300'} flex items-center justify-center text-xs`}>
                    {Math.random() > 0.7 ? '' : Math.random() > 0.5 ? String.fromCharCode(65 + Math.floor(Math.random() * 26)) : ''}
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <p><strong>1 Across:</strong> Author of Romeo and Juliet</p>
                <p><strong>2 Down:</strong> Literary device using like or as</p>
              </div>
            </div>
          )}
          {openGame === "jeopardy" && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold mb-2">Academic Jeopardy</h3>
                <p className="text-slate-600">Choose a category and point value</p>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {['Math', 'Science', 'History', 'English'].map(subject => (
                  <div key={subject} className="space-y-2">
                    <h4 className="font-bold bg-blue-600 text-white p-2 rounded">{subject}</h4>
                    {[100, 200, 300, 400, 500].map(points => (
                      <button key={points} className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                        ${points}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
          {openGame === "timeline" && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold mb-2">History Timeline</h3>
                <p className="text-slate-600">Arrange these events in chronological order</p>
              </div>
              <div className="space-y-3">
                {['Declaration of Independence', 'Boston Tea Party', 'Revolutionary War Ends', 'Constitution Signed'].map((event, i) => (
                  <div key={i} className="p-3 bg-white border-2 border-slate-300 rounded-lg cursor-move hover:bg-slate-50">
                    {event}
                  </div>
                ))}
              </div>
              <div className="mt-4 h-20 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center text-slate-500">
                Drop events here in chronological order
              </div>
            </div>
          )}
          {openGame === "poetry" && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold mb-2">Poetry Builder</h3>
                <p className="text-slate-600">Create a poem about nature using these devices</p>
              </div>
              <div className="space-y-4">
                <textarea 
                  className="w-full h-32 p-3 border border-slate-300 rounded-lg" 
                  placeholder="Write your poem here..."
                />
                <div className="flex flex-wrap gap-2">
                  {['Metaphor', 'Simile', 'Alliteration', 'Rhyme', 'Imagery'].map(device => (
                    <button key={device} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm hover:bg-purple-200">
                      {device}
                    </button>
                  ))}
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <p className="text-sm font-medium">Tip: Try using a metaphor to compare trees to something else!</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
