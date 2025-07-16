import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  BookOpen, Play, Clock, Star, Target, Brain, 
  Lightbulb, CheckCircle, Lock, Zap 
} from "lucide-react";
import EnhancedLessonPlayer from "./EnhancedLessonPlayer";
import type { LessonContent } from "@shared/schema";

interface TopicSpecificLessonsProps {
  subject: string;
  topic: string;
  onLessonComplete?: (xp: number, eduCoins: number) => void;
}

export default function TopicSpecificLessons({ 
  subject, 
  topic, 
  onLessonComplete 
}: TopicSpecificLessonsProps) {
  const [selectedLesson, setSelectedLesson] = useState<LessonContent | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<number>>(new Set());

  const { data: lessons, isLoading } = useQuery({
    queryKey: ["/api/lessons/topic", subject, topic],
    enabled: !!subject && !!topic
  });

  const { data: userCurrency } = useQuery({
    queryKey: ["/api/users/currency"]
  });

  const handleLessonStart = (lesson: LessonContent) => {
    setSelectedLesson(lesson);
  };

  const handleLessonComplete = (xp: number, eduCoins: number) => {
    if (selectedLesson) {
      setCompletedLessons(prev => new Set(prev).add(selectedLesson.id));
    }
    setSelectedLesson(null);
    onLessonComplete?.(xp, eduCoins);
  };

  const getDifficultyColor = (difficulty: number) => {
    switch (difficulty) {
      case 1: return "green";
      case 2: return "yellow";
      case 3: return "orange";
      case 4: return "red";
      default: return "gray";
    }
  };

  const getDifficultyLabel = (difficulty: number) => {
    switch (difficulty) {
      case 1: return "Beginner";
      case 2: return "Intermediate";
      case 3: return "Advanced";
      case 4: return "Expert";
      default: return "Unknown";
    }
  };

  const canAccessLesson = (lesson: LessonContent) => {
    return ((userCurrency as any)?.level || 1) >= (lesson.requiredLevel || 1);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <Brain className="w-8 h-8 animate-spin text-blue-500" />
            <span className="ml-2">Loading {topic} lessons...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!lessons || !Array.isArray(lessons) || lessons.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold mb-2">No Lessons Available</h3>
          <p className="text-gray-600">
            We're still creating {topic} lessons for {subject}. Check back soon!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">{topic} Lessons</h2>
            <p className="text-gray-600">{subject} • {lessons.length} lessons available</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">
              {completedLessons.size} / {lessons.length} completed
            </div>
            <Progress 
              value={(completedLessons.size / lessons.length) * 100} 
              className="w-24 h-2"
            />
          </div>
        </div>

        <div className="grid gap-4">
          {lessons.map((lesson: LessonContent, index: number) => {
            const isCompleted = completedLessons.has(lesson.id);
            const isAccessible = canAccessLesson(lesson);
            const difficultyColor = getDifficultyColor(lesson.difficulty || 1);

            return (
              <Card 
                key={lesson.id} 
                className={`transition-all duration-200 ${
                  isCompleted ? 'bg-green-50 border-green-200' : 
                  isAccessible ? 'hover:shadow-md hover:scale-[1.02]' : 
                  'opacity-60'
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center">
                        <span className="mr-3 text-sm font-normal text-gray-500">
                          {index + 1}.
                        </span>
                        <span>{(lesson.content as any)?.title || lesson.topic}</span>
                        {isCompleted && (
                          <CheckCircle className="w-5 h-5 ml-2 text-green-600" />
                        )}
                        {!isAccessible && (
                          <Lock className="w-4 h-4 ml-2 text-gray-400" />
                        )}
                      </CardTitle>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge 
                          variant="outline" 
                          className={`border-${difficultyColor}-300 text-${difficultyColor}-700`}
                        >
                          {getDifficultyLabel(lesson.difficulty || 1)}
                        </Badge>
                        <Badge variant="secondary">
                          <Clock className="w-3 h-3 mr-1" />
                          {lesson.estimatedDuration}min
                        </Badge>
                        {(lesson.requiredLevel || 1) > 1 && (
                          <Badge variant="outline">
                            Level {lesson.requiredLevel}+
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Lesson Preview */}
                    {(lesson.content as any)?.sections && (
                      <div className="text-sm text-gray-600">
                        <div className="font-medium mb-1">What you'll learn:</div>
                        <ul className="list-disc list-inside space-y-1">
                          {(lesson.content as any).sections.slice(0, 2).map((section: any, idx: number) => (
                            <li key={idx}>{section.title}</li>
                          ))}
                          {(lesson.content as any).sections.length > 2 && (
                            <li className="text-gray-500">
                              +{(lesson.content as any).sections.length - 2} more topics
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    {/* Adaptive Elements Preview */}
                    {lesson.adaptiveElements && (
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        {(lesson.adaptiveElements as any).hints && (
                          <div className="flex items-center">
                            <Lightbulb className="w-3 h-3 mr-1" />
                            <span>Hints available</span>
                          </div>
                        )}
                        {(lesson.adaptiveElements as any).extensions && (
                          <div className="flex items-center">
                            <Zap className="w-3 h-3 mr-1" />
                            <span>Adaptive difficulty</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          <Target className="w-3 h-3 mr-1" />
                          <span>Interactive exercises</span>
                        </div>
                      </div>
                    )}

                    {/* Action Button */}
                    <div className="flex justify-end pt-2">
                      {!isAccessible ? (
                        <div className="text-sm text-gray-500">
                          Requires Level {lesson.requiredLevel}
                        </div>
                      ) : isCompleted ? (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleLessonStart(lesson)}
                        >
                          <BookOpen className="w-4 h-4 mr-1" />
                          Review
                        </Button>
                      ) : (
                        <Button 
                          size="sm"
                          onClick={() => handleLessonStart(lesson)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Play className="w-4 h-4 mr-1" />
                          Start Lesson
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Lesson Player Dialog */}
      <Dialog open={!!selectedLesson} onOpenChange={() => setSelectedLesson(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <BookOpen className="w-5 h-5 mr-2" />
              {(selectedLesson?.content as any)?.title || selectedLesson?.topic}
            </DialogTitle>
          </DialogHeader>
          {selectedLesson && (
            <EnhancedLessonPlayer
              pathId={selectedLesson.pathId}
              topic={selectedLesson.topic}
              onComplete={handleLessonComplete}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}