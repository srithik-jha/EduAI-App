import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import HangmanGame from "@/components/games/HangmanGame";
import BingoGame from "@/components/games/BingoGame";
import PictionaryGame from "@/components/games/PictionaryGame";
import CrosswordGame from "@/components/games/CrosswordGame";
import JeopardyGame from "@/components/games/JeopardyGame";
import { Gamepad2, SpellCheck, Search, HelpCircle, Grid3X3, Calendar, Feather, PenTool, BookOpen, Target, Star } from "lucide-react";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { 
  Trophy, 
  Clock, 
  Users, 
  Play,
  Award,
  TrendingUp,
  Brain,
  Zap,
  BookOpen as BookOpenIcon
} from "lucide-react";

interface GameProgress {
  [key: string]: {
    completed: number;
    total: number;
    lastPlayed: string;
    highScore: number;
  };
}

interface LearningContent {
  subject: string;
  topics: string[];
  vocabulary: string[];
  concepts: string[];
}

interface GameContent {
  words?: string[];
  questions?: Array<{ question: string; answer: string }>;
  clues?: Array<{ word: string; clue: string }>;
  concepts?: string[];
}

export default function LearningGames() {
  const [openGame, setOpenGame] = useState<string | null>(null);
  const [gameProgress, setGameProgress] = useState<GameProgress>({});
  const [learningContent, setLearningContent] = useState<LearningContent[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [currentScore, setCurrentScore] = useState(0);
  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch learning content from user's classes with improved error handling
  useEffect(() => {
    const fetchLearningContent = async () => {
      if (!user?.id) return;
      
      setIsLoadingContent(true);
      try {
        const response = await fetch(`/api/student/${user.id}/learning-content`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setLearningContent(data);
        } else {
          // Fallback to mock data with enhanced content
          setLearningContent([
            {
              subject: "Math",
              topics: ["Algebra", "Geometry", "Fractions", "Decimals", "Percentages"],
              vocabulary: ["equation", "variable", "slope", "perimeter", "area", "fraction", "decimal", "percentage", "ratio", "proportion"],
              concepts: ["solving equations", "finding area", "simplifying fractions", "converting decimals", "calculating percentages"]
            },
            {
              subject: "Science",
              topics: ["Biology", "Chemistry", "Physics", "Earth Science"],
              vocabulary: ["molecule", "atom", "cell", "energy", "force", "ecosystem", "chemical reaction", "gravity", "magnetism"],
              concepts: ["cell structure", "chemical reactions", "motion", "ecosystem interactions", "energy conservation"]
            },
            {
              subject: "English",
              topics: ["Grammar", "Literature", "Writing", "Vocabulary"],
              vocabulary: ["metaphor", "simile", "alliteration", "theme", "plot", "character", "setting", "conflict", "resolution"],
              concepts: ["figurative language", "story elements", "essay writing", "grammar rules", "literary analysis"]
            },
            {
              subject: "History",
              topics: ["Ancient Civilizations", "World Wars", "American History", "Geography"],
              vocabulary: ["civilization", "empire", "revolution", "democracy", "monarchy", "colony", "independence", "constitution"],
              concepts: ["cause and effect", "historical timelines", "geographic influence", "cultural development", "political systems"]
            }
          ]);
        }
      } catch (error) {
        console.error("Failed to fetch learning content:", error);
        toast({
          title: "Content Loading Error",
          description: "Using default learning content. Some features may be limited.",
          variant: "destructive",
        });
      } finally {
        setIsLoadingContent(false);
      }
    };

    fetchLearningContent();
  }, [user?.id, toast]);

  // Load game progress from localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem(`game-progress-${user?.id}`);
    if (savedProgress) {
      try {
        setGameProgress(JSON.parse(savedProgress));
      } catch (error) {
        console.error("Failed to load game progress:", error);
      }
    }
  }, [user?.id]);

  // Save game progress with error handling
  const saveGameProgress = (gameId: string, score: number, completed: boolean) => {
    try {
      const newProgress = {
        ...gameProgress,
        [gameId]: {
          completed: (gameProgress[gameId]?.completed || 0) + (completed ? 1 : 0),
          total: (gameProgress[gameId]?.total || 0) + 1,
          lastPlayed: new Date().toISOString(),
          highScore: Math.max(gameProgress[gameId]?.highScore || 0, score)
        }
      };
      setGameProgress(newProgress);
      localStorage.setItem(`game-progress-${user?.id}`, JSON.stringify(newProgress));
    } catch (error) {
      console.error("Failed to save game progress:", error);
    }
  };

  const games = [
    {
      id: "hangman",
      title: "Educational Hangman",
      description: "Learn vocabulary while playing the classic word game",
      icon: SpellCheck,
      gradient: "from-purple-500 to-pink-500",
      subjects: ["Science", "Math", "History", "English"],
      hint: "Guess the word letter by letter. Use your subject knowledge!"
    },
    {
      id: "bingo",
      title: "Learning Bingo",
      description: "Mark correct answers on your bingo card",
      icon: Gamepad2,
      gradient: "from-blue-500 to-cyan-500",
      subjects: ["Math", "Science", "History"],
      hint: "Solve problems to mark your card. Get 5 in a row to win!"
    },
    {
      id: "pictionary",
      title: "Subject Pictionary",
      description: "Draw and guess concepts from your studies",
      icon: PenTool,
      gradient: "from-pink-500 to-rose-500",
      subjects: ["History", "Science", "English", "Art"],
      hint: "Draw concepts you've learned in class. Be creative!"
    },
    {
      id: "wordsearch",
      title: "Word Search",
      description: "Find hidden words related to your subjects",
      icon: Search,
      gradient: "from-green-500 to-teal-500",
      subjects: ["English", "History", "Science"],
      hint: "Look for vocabulary words from your lessons. They can be diagonal!"
    },
    {
      id: "crossword",
      title: "Educational Crossword",
      description: "Solve clues using your subject knowledge",
      icon: Grid3X3,
      gradient: "from-indigo-500 to-purple-500",
      subjects: ["English", "History", "Science", "Math"],
      hint: "Use your class notes to solve the clues. Think about what you've learned!"
    },
    {
      id: "jeopardy",
      title: "Classroom Jeopardy",
      description: "Answer in the form of a question!",
      icon: HelpCircle,
      gradient: "from-orange-500 to-red-500",
      subjects: ["Math", "Science", "History", "English", "Geography"],
      hint: "Choose a category and point value. Remember to phrase your answer as a question!"
    },
    {
      id: "timeline",
      title: "History Timeline",
      description: "Arrange historical events in chronological order",
      icon: Calendar,
      gradient: "from-amber-500 to-orange-500",
      subjects: ["History", "Social Studies"],
      hint: "Drag events to put them in the correct order. Use your history knowledge!"
    },
    {
      id: "poetry",
      title: "Poetry Builder",
      description: "Create poems using literary devices",
      icon: Feather,
      gradient: "from-violet-500 to-purple-500",
      subjects: ["English", "Literature", "Creative Writing"],
      hint: "Use literary devices you've learned in class. Be creative with your words!"
    }
  ];

  // Type-safe game content generation
  const getGameContent = (gameId: string, subject: string): GameContent | null => {
    const content = learningContent.find(c => c.subject.toLowerCase() === subject.toLowerCase());
    if (!content) return null;

    switch (gameId) {
      case "hangman":
        return { words: content.vocabulary };
      case "bingo":
        return { 
          questions: content.concepts.map(concept => ({
            question: `What is ${concept}?`,
            answer: concept
          }))
        };
      case "crossword":
        return { 
          clues: content.vocabulary.map(word => ({
            word,
            clue: `A term from ${subject} that starts with '${word[0]}'`
          }))
        };
      case "wordsearch":
        return { words: content.vocabulary };
      case "jeopardy":
        return { 
          questions: content.concepts.map(concept => ({
            question: `This is the process of ${concept}`,
            answer: concept
          }))
        };
      default:
        return { words: content.vocabulary };
    }
  };

  const handleGameComplete = (gameId: string, score: number) => {
    saveGameProgress(gameId, score, true);
    setCurrentScore(score);
    
    // Award XP for game completion
    const xpEarned = Math.floor(score / 10);
    toast({
      title: "Game Completed!",
      description: `You earned ${xpEarned} XP! Great job using your learning skills.`,
    });

    // Update student's XP in the system
    if (user?.id) {
      fetch(`/api/student/${user.id}/xp`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({ xp: xpEarned, source: 'game', gameId })
      }).catch(error => {
        console.error("Failed to update XP:", error);
      });
    }
  };

  // Type-safe game component rendering with props
  const renderGameComponent = (gameId: string, subject: string) => {
    const content = getGameContent(gameId, subject);
    
    if (!content) {
      return (
        <div className="text-center py-8">
          <p className="text-slate-500">No content available for this subject.</p>
        </div>
      );
    }
    
    switch (gameId) {
      case "hangman":
        return <HangmanGame words={content.words || []} onComplete={(score) => handleGameComplete(gameId, score)} />;
      case "bingo":
        return <BingoGame questions={content.questions || []} onComplete={(score) => handleGameComplete(gameId, score)} />;
      case "pictionary":
        return <PictionaryGame concepts={content.words || []} onComplete={(score) => handleGameComplete(gameId, score)} />;
      case "crossword":
        return <CrosswordGame clues={content.clues || []} onComplete={(score) => handleGameComplete(gameId, score)} />;
      case "jeopardy":
        return <JeopardyGame questions={content.questions || []} onComplete={(score) => handleGameComplete(gameId, score)} />;
      default:
        return (
          <div className="text-center py-8">
            <p className="text-slate-500">Game not implemented yet.</p>
          </div>
        );
    }
  };

  const handleGameOpen = (gameId: string) => {
    setOpenGame(gameId);
    setSelectedSubject(""); // Reset subject selection
    setCurrentScore(0);
  };

  return (
    <div className="space-y-6 relative">
      {/* Learning Content Integration */}
      {learningContent.length > 0 && (
        <Card className="edu-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpenIcon className="w-5 h-5" />
              Your Learning Content
              {isLoadingContent && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  Loading...
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {learningContent.map((subject) => (
                <div key={subject.subject} className="p-4 border rounded-lg">
                  <h4 className="font-semibold text-slate-800 mb-2">{subject.subject}</h4>
                  <div className="space-y-1 text-sm text-slate-600">
                    <p><strong>Topics:</strong> {subject.topics.join(", ")}</p>
                    <p><strong>Vocabulary:</strong> {subject.vocabulary.length} words</p>
                    <p><strong>Concepts:</strong> {subject.concepts.length} concepts</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-5 h-5" />
            Learning Games
            </div>
            {currentScore > 0 && (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                +{currentScore} XP
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {games.map((game) => {
              const IconComponent = game.icon;
              const progress = gameProgress[game.id];
              const completionRate = progress ? (progress.completed / progress.total) * 100 : 0;
              
              return (
                <div
                  key={game.id}
                  className={`bg-gradient-to-br ${game.gradient} rounded-lg p-4 text-white cursor-pointer hover:scale-105 transition-transform relative`}
                  onClick={() => handleGameOpen(game.id)}
                >
                  <IconComponent className="w-8 h-8 mb-2" />
                  <h3 className="font-semibold">{game.title}</h3>
                  <p className="text-sm opacity-90 mb-2">{game.description}</p>
                  
                  {/* Progress indicator */}
                  {progress && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs mb-1">
                        <span>Progress</span>
                        <span>{Math.round(completionRate)}%</span>
                      </div>
                      <Progress value={completionRate} className="h-1 bg-white/20" />
                    </div>
                  )}
                  
                  {/* High score badge */}
                  {progress?.highScore && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="secondary" className="bg-white/20 text-white text-xs">
                        Best: {progress.highScore}
                      </Badge>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!openGame} onOpenChange={() => setOpenGame(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {games.find(g => g.id === openGame)?.icon && 
                  React.createElement(games.find(g => g.id === openGame)!.icon, { className: "w-5 h-5" })
                }
              {games.find(g => g.id === openGame)?.title || "Game"}
              </div>
              {selectedSubject && (
                <Badge variant="outline">{selectedSubject}</Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              {games.find(g => g.id === openGame)?.hint}
            </DialogDescription>
          </DialogHeader>
          
          {/* Subject Selection */}
          {openGame && !selectedSubject && (
            <div className="mb-4">
              <h4 className="font-medium mb-2">Choose a subject:</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {games.find(g => g.id === openGame)?.subjects.map(subject => (
                  <Button
                    key={subject}
                    variant="outline"
                    onClick={() => setSelectedSubject(subject)}
                    className="text-sm"
                  >
                    {subject}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Game Content */}
          {openGame && selectedSubject && (
            <div className="mt-4">
              {renderGameComponent(openGame, selectedSubject)}
              
              {/* Fallback games for unimplemented components */}
          {openGame === "wordsearch" && (
            <div className="p-6">
              <div className="text-center mb-4">
                    <h3 className="text-xl font-bold mb-2">{selectedSubject} Word Search</h3>
                    <p className="text-slate-600">Find these words: {getGameContent(openGame, selectedSubject)?.words?.slice(0, 5).join(", ")}</p>
              </div>
              <div className="grid grid-cols-10 gap-1 max-w-md mx-auto text-xs">
                {Array.from({length: 100}, (_, i) => (
                  <div key={i} className="aspect-square border border-slate-300 flex items-center justify-center bg-white hover:bg-yellow-100 cursor-pointer">
                    {String.fromCharCode(65 + Math.floor(Math.random() * 26))}
                  </div>
                ))}
              </div>
                  <div className="mt-4 text-center">
                    <Button onClick={() => handleGameComplete(openGame, 50)}>
                      Complete Word Search
                    </Button>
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
                    {["Ancient Egypt", "Roman Empire", "Middle Ages", "Renaissance", "Industrial Revolution"].map((event, index) => (
                      <div key={event} className="p-3 border rounded bg-slate-50 cursor-move">
                    {event}
                  </div>
                ))}
              </div>
                  <div className="mt-4 text-center">
                    <Button onClick={() => handleGameComplete(openGame, 75)}>
                      Check Timeline
                    </Button>
              </div>
            </div>
          )}
          {openGame === "poetry" && (
            <div className="p-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold mb-2">Poetry Builder</h3>
                    <p className="text-slate-600">Create a poem using literary devices from {selectedSubject}</p>
              </div>
                <textarea 
                    className="w-full h-32 p-3 border rounded"
                  placeholder="Write your poem here..."
                />
                  <div className="mt-4 text-center">
                    <Button onClick={() => handleGameComplete(openGame, 60)}>
                      Submit Poem
                    </Button>
                </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Game Agent Widget */}
      <AgentWidget 
        type="general"
        icon={<Gamepad2 className="w-5 h-5 text-purple-500" />}
        label="Game Agent"
      />
    </div>
  );
}
