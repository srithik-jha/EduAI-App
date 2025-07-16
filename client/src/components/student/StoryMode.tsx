import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { 
  BookOpen, 
  Play, 
  Users, 
  Star,
  Heart,
  Volume2,
  VolumeX,
  SkipForward,
  RotateCcw,
  Trophy,
  Sparkles,
  MessageCircle,
  Timer,
  Target,
  PenTool,
  Share2,
  MessageSquare,
  TrendingUp,
  Award
} from "lucide-react";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";

interface Character {
  id: string;
  name: string;
  avatar: string;
  role: string;
  personality: string;
}

interface DialogueLine {
  characterId: string;
  text: string;
  audio?: string;
  emotion: 'happy' | 'sad' | 'excited' | 'confused' | 'thinking';
}

interface Choice {
  id: string;
  text: string;
  consequence: string;
  points: number;
  skillsUsed: string[];
}

interface StoryScene {
  id: string;
  title: string;
  description: string;
  setting: string;
  dialogue: DialogueLine[];
  choices?: Choice[];
  question?: {
    text: string;
    options: string[];
    correct: number;
    explanation: string;
  };
  outcome?: {
    text: string;
    xpGained: number;
    skillsLearned: string[];
  };
}

interface Story {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  subject: string;
  characters: Character[];
  scenes: StoryScene[];
  totalXp: number;
  skills: string[];
  unlocked: boolean;
  completed: boolean;
  progress: number;
}

export default function StoryMode() {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [currentScene, setCurrentScene] = useState(0);
  const [currentDialogue, setCurrentDialogue] = useState(0);
  const [userChoices, setUserChoices] = useState<{[sceneId: string]: string}>({});
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [hearts, setHearts] = useState(5);
  const [totalXp, setTotalXp] = useState(0);

  useEffect(() => {
    initializeStories();
  }, []);

  const initializeStories = () => {
    const storyData: Story[] = [
      {
        id: "math-market",
        title: "The Market Adventure",
        description: "Help Emma shop for her family's dinner party while learning about money, fractions, and percentages.",
        difficulty: "beginner",
        duration: "15 min",
        subject: "Mathematics",
        unlocked: true,
        completed: false,
        progress: 0,
        totalXp: 150,
        skills: ["Money calculations", "Fractions", "Percentages", "Problem solving"],
        characters: [
          {
            id: "emma",
            name: "Emma",
            avatar: "👩‍🎓",
            role: "Student",
            personality: "Curious and determined"
          },
          {
            id: "shopkeeper",
            name: "Mr. Garcia",
            avatar: "👨‍💼",
            role: "Shopkeeper",
            personality: "Helpful and patient"
          },
          {
            id: "mom",
            name: "Mom",
            avatar: "👩‍🦰",
            role: "Parent",
            personality: "Encouraging and wise"
          }
        ],
        scenes: [
          {
            id: "scene1",
            title: "The Shopping List",
            description: "Emma receives her shopping list and budget",
            setting: "Kitchen at home",
            dialogue: [
              {
                characterId: "mom",
                text: "Emma, I need you to go to the market for me. We're having guests for dinner!",
                emotion: "happy"
              },
              {
                characterId: "emma",
                text: "Sure, Mom! What do we need?",
                emotion: "excited"
              },
              {
                characterId: "mom",
                text: "Here's the list and $50. We need: 2 pounds of apples at $2.50 per pound, chicken for 6 people at $8 per pound, and rice.",
                emotion: "thinking"
              }
            ],
            question: {
              text: "How much will 2 pounds of apples cost?",
              options: ["$2.50", "$4.50", "$5.00", "$7.50"],
              correct: 2,
              explanation: "2 pounds × $2.50 per pound = $5.00"
            },
            outcome: {
              text: "Great calculation! You're ready to help Emma shop wisely.",
              xpGained: 25,
              skillsLearned: ["Multiplication with decimals"]
            }
          },
          {
            id: "scene2",
            title: "At the Market",
            description: "Emma arrives at the busy marketplace",
            setting: "Local marketplace",
            dialogue: [
              {
                characterId: "shopkeeper",
                text: "Welcome to Garcia's Market! How can I help you today?",
                emotion: "happy"
              },
              {
                characterId: "emma",
                text: "Hi! I need apples, chicken, and rice for a dinner party.",
                emotion: "thinking"
              },
              {
                characterId: "shopkeeper",
                text: "Perfect! The apples are $2.50 per pound, chicken is $8 per pound, and rice is $3 for a 2-pound bag.",
                emotion: "happy"
              }
            ],
            choices: [
              {
                id: "choice1",
                text: "Buy exactly what's on the list",
                consequence: "You follow the plan perfectly",
                points: 20,
                skillsUsed: ["Following instructions"]
              },
              {
                id: "choice2",
                text: "Ask about discounts or deals",
                consequence: "Mr. Garcia offers a 10% discount on purchases over $20",
                points: 30,
                skillsUsed: ["Smart shopping", "Percentage calculations"]
              },
              {
                id: "choice3",
                text: "Buy extra items just in case",
                consequence: "You might go over budget",
                points: 10,
                skillsUsed: ["Risk assessment"]
              }
            ]
          },
          {
            id: "scene3",
            title: "Making the Purchase",
            description: "Time to calculate the total and pay",
            setting: "Checkout counter",
            dialogue: [
              {
                characterId: "shopkeeper",
                text: "Let me ring this up for you. That's $5 for apples, $16 for 2 pounds of chicken, and $3 for rice.",
                emotion: "thinking"
              },
              {
                characterId: "emma",
                text: "So the total before any discount is...?",
                emotion: "thinking"
              }
            ],
            question: {
              text: "What's the total before discount?",
              options: ["$22", "$24", "$26", "$28"],
              correct: 1,
              explanation: "$5 + $16 + $3 = $24"
            },
            outcome: {
              text: "Excellent math skills! Emma successfully completed her shopping trip.",
              xpGained: 50,
              skillsLearned: ["Addition", "Money management", "Real-world math"]
            }
          }
        ]
      },
      {
        id: "science-lab",
        title: "The Mystery Reaction",
        description: "Join Dr. Chen and her student Alex as they investigate an unexpected chemical reaction in the school lab.",
        difficulty: "intermediate",
        duration: "20 min",
        subject: "Science",
        unlocked: true,
        completed: false,
        progress: 0,
        totalXp: 200,
        skills: ["Scientific method", "Chemical reactions", "Observation", "Hypothesis formation"],
        characters: [
          {
            id: "alex",
            name: "Alex",
            avatar: "👨‍🎓",
            role: "Student",
            personality: "Analytical and curious"
          },
          {
            id: "dr_chen",
            name: "Dr. Chen",
            avatar: "👩‍🔬",
            role: "Science Teacher",
            personality: "Methodical and encouraging"
          },
          {
            id: "lab_assistant",
            name: "Maria",
            avatar: "👩‍🔬",
            role: "Lab Assistant",
            personality: "Detail-oriented and helpful"
          }
        ],
        scenes: [
          {
            id: "scene1",
            title: "The Unexpected Discovery",
            description: "Alex notices something unusual during a routine experiment",
            setting: "High school chemistry lab",
            dialogue: [
              {
                characterId: "alex",
                text: "Dr. Chen, this is weird. When I mixed the solutions, it turned purple instead of blue!",
                emotion: "confused"
              },
              {
                characterId: "dr_chen",
                text: "Interesting observation, Alex! What do you think might have caused this unexpected result?",
                emotion: "thinking"
              },
              {
                characterId: "alex",
                text: "Maybe I used the wrong solution? Or the wrong amount?",
                emotion: "thinking"
              }
            ],
            choices: [
              {
                id: "choice1",
                text: "Check the solution labels carefully",
                consequence: "You discover one solution was mislabeled",
                points: 30,
                skillsUsed: ["Attention to detail", "Problem identification"]
              },
              {
                id: "choice2",
                text: "Repeat the experiment exactly as before",
                consequence: "The same purple color appears again",
                points: 25,
                skillsUsed: ["Experimental replication", "Scientific method"]
              },
              {
                id: "choice3",
                text: "Research what could cause color changes",
                consequence: "You learn about pH indicators and contamination",
                points: 35,
                skillsUsed: ["Research skills", "Scientific literature"]
              }
            ]
          }
        ]
      },
      {
        id: "english-debate",
        title: "The School Debate",
        description: "Help Sarah prepare for and participate in the school debate about renewable energy.",
        difficulty: "advanced",
        duration: "25 min",
        subject: "English",
        unlocked: false,
        completed: false,
        progress: 0,
        totalXp: 250,
        skills: ["Argumentation", "Public speaking", "Research", "Critical thinking"],
        characters: [
          {
            id: "sarah",
            name: "Sarah",
            avatar: "👩‍🎓",
            role: "Debate Team Member",
            personality: "Articulate and passionate"
          },
          {
            id: "coach",
            name: "Ms. Rodriguez",
            avatar: "👩‍🏫",
            role: "Debate Coach",
            personality: "Strategic and supportive"
          },
          {
            id: "opponent",
            name: "Marcus",
            avatar: "👨‍🎓",
            role: "Opposing Debater",
            personality: "Competitive and well-prepared"
          }
        ],
        scenes: [
          {
            id: "scene1",
            title: "Preparation Phase",
            description: "Sarah researches and prepares her arguments",
            setting: "School library",
            dialogue: [
              {
                characterId: "coach",
                text: "Sarah, remember that a strong argument needs three things: evidence, logic, and emotional appeal.",
                emotion: "thinking"
              },
              {
                characterId: "sarah",
                text: "I've found great statistics about solar energy costs, but I need to organize my thoughts better.",
                emotion: "thinking"
              }
            ]
          }
        ]
      }
    ];

    setStories(storyData);
  };

  const handleStorySelect = (story: Story) => {
    if (!story.unlocked) return;
    setSelectedStory(story);
    setCurrentScene(0);
    setCurrentDialogue(0);
    setUserChoices({});
  };

  const handleDialogueNext = () => {
    if (!selectedStory) return;
    
    const scene = selectedStory.scenes[currentScene];
    if (currentDialogue < scene.dialogue.length - 1) {
      setCurrentDialogue(currentDialogue + 1);
    } else {
      // Move to choices or question phase
      setCurrentDialogue(-1); // Signal end of dialogue
    }
  };

  const handleChoice = (choiceId: string) => {
    if (!selectedStory) return;
    
    const scene = selectedStory.scenes[currentScene];
    setUserChoices(prev => ({ ...prev, [scene.id]: choiceId }));
    
    // Move to next scene or end story
    if (currentScene < selectedStory.scenes.length - 1) {
      setCurrentScene(currentScene + 1);
      setCurrentDialogue(0);
    } else {
      // Story completed
      handleStoryComplete();
    }
  };

  const handleQuestionAnswer = (answerIndex: number) => {
    if (!selectedStory) return;
    
    const scene = selectedStory.scenes[currentScene];
    const question = scene.question;
    
    if (question && answerIndex === question.correct) {
      setTotalXp(prev => prev + (scene.outcome?.xpGained || 0));
    } else {
      setHearts(prev => Math.max(0, prev - 1));
    }

    // Move to next scene
    if (currentScene < selectedStory.scenes.length - 1) {
      setCurrentScene(currentScene + 1);
      setCurrentDialogue(0);
    } else {
      handleStoryComplete();
    }
  };

  const handleStoryComplete = () => {
    if (!selectedStory) return;
    
    setStories(prev => 
      prev.map(story => 
        story.id === selectedStory.id 
          ? { ...story, completed: true, progress: 100 }
          : story
      )
    );
    
    setSelectedStory(null);
  };

  const renderStoryList = () => (
    <div className="grid gap-6">
      {stories.map((story) => (
        <Card 
          key={story.id} 
          className={`hover:shadow-lg transition-shadow cursor-pointer ${
            !story.unlocked ? 'opacity-50' : ''
          }`}
          onClick={() => handleStorySelect(story)}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-xl font-bold text-slate-800">{story.title}</h3>
                  {story.completed && <Trophy className="w-5 h-5 text-yellow-500" />}
                  {!story.unlocked && <span className="text-xl">🔒</span>}
                </div>
                <p className="text-slate-600 mb-3">{story.description}</p>
                
                <div className="flex items-center space-x-4 text-sm text-slate-500 mb-3">
                  <div className="flex items-center">
                    <Timer className="w-4 h-4 mr-1" />
                    <span>{story.duration}</span>
                  </div>
                  <div className="flex items-center">
                    <BookOpen className="w-4 h-4 mr-1" />
                    <span>{story.subject}</span>
                  </div>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 mr-1" />
                    <span>{story.totalXp} XP</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {story.skills.slice(0, 3).map((skill) => (
                    <Badge key={skill} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {story.skills.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{story.skills.length - 3} more
                    </Badge>
                  )}
                </div>

                {story.progress > 0 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progress</span>
                      <span>{story.progress}%</span>
                    </div>
                    <Progress value={story.progress} className="h-2" />
                  </div>
                )}
              </div>
              
              <div className="ml-4">
                <Badge 
                  variant="outline" 
                  className={`${
                    story.difficulty === 'beginner' ? 'bg-green-50 text-green-700 border-green-200' :
                    story.difficulty === 'intermediate' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                    'bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  {story.difficulty}
                </Badge>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {story.characters.slice(0, 3).map((char) => (
                <span key={char.id} className="text-2xl" title={char.name}>
                  {char.avatar}
                </span>
              ))}
              {story.unlocked ? (
                <Button size="sm" className="ml-auto">
                  <Play className="w-4 h-4 mr-2" />
                  {story.completed ? 'Play Again' : story.progress > 0 ? 'Continue' : 'Start Story'}
                </Button>
              ) : (
                <Button size="sm" variant="outline" disabled className="ml-auto">
                  Locked
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderStoryPlayer = () => {
    if (!selectedStory) return null;
    
    const scene = selectedStory.scenes[currentScene];
    const character = currentDialogue >= 0 && currentDialogue < scene.dialogue.length 
      ? selectedStory.characters.find(c => c.id === scene.dialogue[currentDialogue].characterId)
      : null;
    const currentLine = currentDialogue >= 0 && currentDialogue < scene.dialogue.length 
      ? scene.dialogue[currentDialogue] 
      : null;

    return (
      <div className="max-w-4xl mx-auto">
        {/* Story Header */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{selectedStory.title}</h2>
                <p className="text-slate-600">{scene.title}</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Heart 
                      key={i} 
                      className={`w-5 h-5 ${i < hearts ? 'text-red-500 fill-current' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedStory(null)}
                >
                  Exit Story
                </Button>
              </div>
            </div>
            <Progress 
              value={((currentScene + 1) / selectedStory.scenes.length) * 100} 
              className="h-2 mt-3"
            />
          </CardContent>
        </Card>

        {/* Main Story Area */}
        <Card className="min-h-[500px]">
          <CardContent className="p-6">
            {/* Setting */}
            <div className="text-center mb-6">
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                📍 {scene.setting}
              </Badge>
            </div>

            {/* Character Dialogue */}
            {currentLine && character && (
              <div className="mb-6">
                <div className="flex items-start space-x-4 mb-4">
                  <div className="text-4xl">{character.avatar}</div>
                  <div className="flex-1">
                    <div className="bg-slate-100 rounded-lg p-4 relative">
                      <div className="absolute -left-2 top-4 w-4 h-4 bg-slate-100 transform rotate-45"></div>
                      <div className="flex items-center mb-2">
                        <h4 className="font-semibold text-slate-800">{character.name}</h4>
                        <Badge variant="outline" className="ml-2 text-xs">
                          {character.role}
                        </Badge>
                      </div>
                      <p className="text-slate-700">{currentLine.text}</p>
                    </div>
                  </div>
                </div>
                
                <div className="text-center">
                  <Button onClick={handleDialogueNext}>
                    {currentDialogue < scene.dialogue.length - 1 ? (
                      <>
                        <SkipForward className="w-4 h-4 mr-2" />
                        Continue
                      </>
                    ) : (
                      <>
                        <Target className="w-4 h-4 mr-2" />
                        {scene.choices ? 'Make Choice' : 'Answer Question'}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Choices */}
            {currentDialogue === -1 && scene.choices && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-center mb-4">What should you do?</h3>
                <div className="space-y-3">
                  {scene.choices.map((choice) => (
                    <Button
                      key={choice.id}
                      variant="outline"
                      className="w-full p-4 h-auto text-left justify-start"
                      onClick={() => handleChoice(choice.id)}
                    >
                      <div>
                        <p className="font-medium">{choice.text}</p>
                        <p className="text-sm text-slate-600 mt-1">{choice.consequence}</p>
                        <div className="flex items-center mt-2 space-x-2">
                          <Star className="w-3 h-3 text-yellow-500" />
                          <span className="text-xs">{choice.points} points</span>
                          <span className="text-xs text-slate-500">
                            Skills: {choice.skillsUsed.join(', ')}
                          </span>
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Question */}
            {currentDialogue === -1 && scene.question && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-center mb-4">{scene.question.text}</h3>
                <RadioGroup onValueChange={(value) => handleQuestionAnswer(parseInt(value))}>
                  {scene.question.options.map((option, index) => (
                    <div key={index} className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50">
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                      <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                        {option}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6 relative">
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BookOpen className="w-5 h-5 mr-2" />
            Story Mode
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Story Mode</h2>
              <p className="text-slate-600">Learn through interactive, narrative-driven adventures</p>
            </div>
            {selectedStory && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <Sparkles className="w-5 h-5 text-purple-500 mr-2" />
                  <span className="font-semibold">{totalXp} XP</span>
                </div>
              </div>
            )}
          </div>

          {selectedStory ? renderStoryPlayer() : renderStoryList()}
        </CardContent>
      </Card>

      {/* Story Agent Widget */}
      <AgentWidget type="general" icon={<BookOpen className="w-5 h-5 text-purple-500" />} label="Story Agent">
        <div className="text-xs text-slate-600 mb-2">Need writing help? Your AI story assistant can help you create amazing stories and improve your writing skills.</div>
        <div className="space-y-3">
          <div className="p-3 bg-purple-50 rounded-lg">
            <h4 className="font-semibold text-purple-800 mb-1">Writing Tips</h4>
            <ul className="text-xs text-purple-700 space-y-1">
              <li>• Start with a strong opening</li>
              <li>• Show, don't just tell</li>
              <li>• Use descriptive language</li>
              <li>• Create interesting characters</li>
            </ul>
          </div>
          <Button size="sm" className="w-full">
            Get Writing Prompts
          </Button>
          <Button size="sm" variant="outline" className="w-full">
            Story Ideas
          </Button>
        </div>
      </AgentWidget>
    </div>
  );
}