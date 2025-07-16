import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  Circle, 
  Lock, 
  Star, 
  Flame,
  Crown,
  Zap,
  Trophy,
  Play
} from "lucide-react";

interface Lesson {
  id: number;
  title: string;
  type: 'lesson' | 'practice' | 'test' | 'crown';
  status: 'locked' | 'available' | 'completed' | 'perfect';
  xp: number;
  difficulty: number;
  position: { x: number; y: number };
}

interface LessonTreeProps {
  subject: string;
  lessons: Lesson[];
  onLessonClick: (lesson: Lesson) => void;
}

export default function LessonTree({ subject, lessons, onLessonClick }: LessonTreeProps) {
  const [hoveredLesson, setHoveredLesson] = useState<number | null>(null);

  const getLessonIcon = (lesson: Lesson) => {
    switch (lesson.type) {
      case 'crown':
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 'test':
        return <Trophy className="w-6 h-6 text-purple-500" />;
      case 'practice':
        return <Zap className="w-6 h-6 text-blue-500" />;
      default:
        return <Play className="w-6 h-6 text-green-500" />;
    }
  };

  const getLessonColor = (lesson: Lesson) => {
    switch (lesson.status) {
      case 'locked':
        return 'bg-gray-200 border-gray-300 text-gray-400';
      case 'available':
        return 'bg-green-100 border-green-300 text-green-700 hover:bg-green-200 hover:scale-110';
      case 'completed':
        return 'bg-blue-100 border-blue-300 text-blue-700 hover:bg-blue-200 hover:scale-105';
      case 'perfect':
        return 'bg-yellow-100 border-yellow-300 text-yellow-700 hover:bg-yellow-200 hover:scale-105';
      default:
        return 'bg-gray-200 border-gray-300 text-gray-400';
    }
  };

  const getStatusIcon = (lesson: Lesson) => {
    switch (lesson.status) {
      case 'locked':
        return <Lock className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'perfect':
        return <Star className="w-4 h-4 text-yellow-500 fill-current" />;
      default:
        return <Circle className="w-4 h-4" />;
    }
  };

  // Create default lesson data for demonstration
  const defaultLessons: Lesson[] = [
    { id: 1, title: "Basic Algebra", type: 'lesson', status: 'perfect', xp: 20, difficulty: 1, position: { x: 50, y: 10 } },
    { id: 2, title: "Linear Equations", type: 'lesson', status: 'completed', xp: 25, difficulty: 2, position: { x: 30, y: 25 } },
    { id: 3, title: "Graphing Lines", type: 'lesson', status: 'completed', xp: 30, difficulty: 2, position: { x: 70, y: 25 } },
    { id: 4, title: "Practice: Slopes", type: 'practice', status: 'available', xp: 15, difficulty: 2, position: { x: 50, y: 40 } },
    { id: 5, title: "Quadratic Equations", type: 'lesson', status: 'available', xp: 35, difficulty: 3, position: { x: 25, y: 55 } },
    { id: 6, title: "Factoring", type: 'lesson', status: 'locked', xp: 40, difficulty: 3, position: { x: 75, y: 55 } },
    { id: 7, title: "Unit Test", type: 'test', status: 'locked', xp: 50, difficulty: 4, position: { x: 50, y: 70 } },
    { id: 8, title: "Crown Level", type: 'crown', status: 'locked', xp: 100, difficulty: 5, position: { x: 50, y: 85 } }
  ];

  // Defensive: ensure lessons is always an array
  const safeLessons = Array.isArray(lessons) ? lessons : [];
  const displayLessons = safeLessons.length > 0 ? safeLessons : defaultLessons;

  return (
    <div className="relative">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-slate-800 mb-2">{subject} Learning Tree</h3>
        <div className="flex items-center space-x-4 text-sm text-slate-600">
          <div className="flex items-center">
            <Star className="w-4 h-4 text-yellow-500 mr-1 fill-current" />
            <span>Perfect Lessons: {displayLessons.filter(l => l.status === 'perfect').length}</span>
          </div>
          <div className="flex items-center">
            <CheckCircle className="w-4 h-4 text-blue-500 mr-1" />
            <span>Completed: {displayLessons.filter(l => l.status === 'completed').length}</span>
          </div>
          <div className="flex items-center">
            <Zap className="w-4 h-4 text-green-500 mr-1" />
            <span>Available: {displayLessons.filter(l => l.status === 'available').length}</span>
          </div>
        </div>
      </div>

      {/* Lesson Tree */}
      <div className="relative min-h-[600px] bg-gradient-to-b from-blue-50 to-green-50 rounded-2xl p-8 overflow-hidden">
        {/* Connecting lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
          {displayLessons.map((lesson, index) => {
            const nextLesson = displayLessons[index + 1];
            if (!nextLesson) return null;
            
            const x1 = `${lesson.position.x}%`;
            const y1 = `${lesson.position.y + 5}%`;
            const x2 = `${nextLesson.position.x}%`;
            const y2 = `${nextLesson.position.y - 5}%`;
            
            return (
              <line
                key={`line-${lesson.id}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#cbd5e1"
                strokeWidth="3"
                strokeDasharray={lesson.status === 'completed' || lesson.status === 'perfect' ? "0" : "5,5"}
                opacity={lesson.status === 'locked' ? 0.3 : 0.7}
              />
            );
          })}
        </svg>

        {/* Lesson Nodes */}
        {displayLessons.map((lesson) => (
          <div
            key={lesson.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{ 
              left: `${lesson.position.x}%`, 
              top: `${lesson.position.y}%`,
              zIndex: 10
            }}
            onMouseEnter={() => setHoveredLesson(lesson.id)}
            onMouseLeave={() => setHoveredLesson(null)}
          >
            <div className="relative">
              {/* Lesson Button */}
              <Button
                className={`w-16 h-16 rounded-full p-0 border-4 transition-all duration-300 ${getLessonColor(lesson)} ${
                  lesson.status === 'locked' ? 'cursor-not-allowed' : 'cursor-pointer'
                }`}
                disabled={lesson.status === 'locked'}
                onClick={() => lesson.status !== 'locked' && onLessonClick(lesson)}
              >
                <div className="flex flex-col items-center">
                  {getLessonIcon(lesson)}
                </div>
              </Button>

              {/* Status indicator */}
              <div className="absolute -top-1 -right-1 bg-white rounded-full p-1 border-2 border-white">
                {getStatusIcon(lesson)}
              </div>

              {/* Difficulty stars */}
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex">
                {Array.from({ length: lesson.difficulty }, (_, i) => (
                  <Star 
                    key={i} 
                    className="w-2 h-2 text-yellow-400 fill-current" 
                  />
                ))}
              </div>

              {/* Hover tooltip */}
              {hoveredLesson === lesson.id && lesson.status !== 'locked' && (
                <Card className="absolute bottom-20 left-1/2 transform -translate-x-1/2 w-48 z-20 animate-in fade-in duration-200">
                  <CardContent className="p-3">
                    <h4 className="font-semibold text-sm mb-1">{lesson.title}</h4>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>{lesson.type.charAt(0).toUpperCase() + lesson.type.slice(1)}</span>
                      <div className="flex items-center">
                        <Zap className="w-3 h-3 mr-1 text-blue-500" />
                        <span>+{lesson.xp} XP</span>
                      </div>
                    </div>
                    {lesson.status === 'available' && (
                      <Badge className="w-full mt-2 bg-green-500 hover:bg-green-600 text-white">
                        Start Lesson
                      </Badge>
                    )}
                    {lesson.status === 'completed' && (
                      <Badge variant="outline" className="w-full mt-2 text-blue-600 border-blue-200">
                        Practice Again
                      </Badge>
                    )}
                    {lesson.status === 'perfect' && (
                      <Badge className="w-full mt-2 bg-yellow-500 hover:bg-yellow-600 text-white">
                        Perfect! Replay?
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ))}

        {/* Floating achievement particles */}
        <div className="absolute top-4 right-4 animate-bounce" style={{animationDelay: '0s'}}>
          <Star className="w-6 h-6 text-yellow-400 fill-current opacity-70" />
        </div>
        <div className="absolute top-16 left-8 animate-bounce" style={{animationDelay: '1s'}}>
          <Flame className="w-5 h-5 text-orange-400 opacity-60" />
        </div>
        <div className="absolute bottom-16 right-12 animate-bounce" style={{animationDelay: '2s'}}>
          <Trophy className="w-5 h-5 text-purple-400 opacity-60" />
        </div>
      </div>

      {/* Progress Summary */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {Math.round((displayLessons.filter(l => l.status === 'completed' || l.status === 'perfect').length / displayLessons.length) * 100)}%
            </div>
            <p className="text-sm text-slate-600">Course Progress</p>
            <Progress 
              value={(displayLessons.filter(l => l.status === 'completed' || l.status === 'perfect').length / displayLessons.length) * 100} 
              className="mt-2 h-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {displayLessons.reduce((total, lesson) => 
                lesson.status === 'completed' || lesson.status === 'perfect' ? total + lesson.xp : total, 0
              )}
            </div>
            <p className="text-sm text-slate-600">XP Earned</p>
            <div className="flex items-center justify-center mt-2">
              <Zap className="w-4 h-4 text-blue-500 mr-1" />
              <span className="text-xs text-slate-600">From this tree</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {displayLessons.filter(l => l.status === 'perfect').length}
            </div>
            <p className="text-sm text-slate-600">Perfect Lessons</p>
            <div className="flex items-center justify-center mt-2">
              <Star className="w-4 h-4 text-yellow-500 mr-1 fill-current" />
              <span className="text-xs text-slate-600">Gold standard</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}