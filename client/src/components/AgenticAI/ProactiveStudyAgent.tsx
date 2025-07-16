import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  Clock, 
  Target, 
  TrendingUp, 
  Brain,
  BookOpen,
  Zap,
  AlertCircle,
  CheckCircle,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface StudySession {
  id: string;
  subject: string;
  duration: number;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  completed: boolean;
  quizScore?: number;
}

interface Assignment {
  id: string;
  title: string;
  subject: string;
  dueDate: string;
  completed: boolean;
  grade?: number;
}

interface ProactiveStudyAgentProps {
  studentId: string;
  onScheduleUpdate?: (schedule: StudySession[]) => void;
}

const ProactiveStudyAgent: React.FC<ProactiveStudyAgentProps> = ({
  studentId,
  onScheduleUpdate
}) => {
  const [loading, setLoading] = useState(false);
  const [studySchedule, setStudySchedule] = useState<StudySession[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [quizData, setQuizData] = useState<any[]>([]);
  const [aiInsights, setAiInsights] = useState<string>('');
  const { toast } = useToast();

  // Fetch student data
  useEffect(() => {
    fetchStudentData();
  }, [studentId]);

  const fetchStudentData = async () => {
    setLoading(true);
    try {
      // Fetch assignments from Google Classroom
      const assignmentsResponse = await fetch(`/api/student/${studentId}/assignments`);
      const assignmentsData = await assignmentsResponse.json();
      setAssignments(assignmentsData.assignments || []);

      // Fetch quiz performance data
      const quizResponse = await fetch(`/api/student/${studentId}/quiz-performance`);
      const quizData = await quizResponse.json();
      setQuizData(quizData.quizzes || []);

      // Generate AI-powered study schedule
      await generateProactiveSchedule(assignmentsData.assignments, quizData.quizzes);
    } catch (error) {
      console.error('Error fetching student data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch student data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateProactiveSchedule = async (assignments: Assignment[], quizzes: any[]) => {
    setLoading(true);
    try {
      // Use the backend agent API
      const response = await fetch('/api/agents/study-schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: studentId,
          userRole: 'student',
          gradeLevel: 'unknown', // TODO: get real gradeLevel if available
          subjects: [], // TODO: get real subjects if available
          learningStyle: '', // TODO: get real learningStyle if available
          preferences: {}, // TODO: get real preferences if available
          quizResults: quizzes,
          assignments: assignments,
          currentSchedule: studySchedule,
          performanceMetrics: {}, // TODO: get real metrics if available
        }),
      });

      const data = await response.json();
      if (data.success && data.result) {
        setStudySchedule(data.result.schedule || []);
        setAiInsights(data.result.performanceInsights || '');
        onScheduleUpdate?.(data.result.schedule || []);
        
        // Check if agent notifications are enabled
        const agentNotificationsEnabled = localStorage.getItem('agentNotifications') !== 'false';
        if (agentNotificationsEnabled) {
          toast({
            title: "Schedule Updated",
            description: "AI has optimized your study schedule based on your performance!",
          });
        }
      } else {
        throw new Error(data.error || 'Failed to generate schedule');
      }
    } catch (error) {
      console.error('Error generating schedule:', error);
      toast({
        title: "Error",
        description: "Failed to generate proactive study schedule",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const markSessionComplete = async (sessionId: string) => {
    try {
      const updatedSchedule = studySchedule.map(session =>
        session.id === sessionId ? { ...session, completed: true } : session
      );
      setStudySchedule(updatedSchedule);

      // Send completion data to AI for future optimization
      await fetch('/api/ai/study-session-complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          sessionId,
          completedAt: new Date().toISOString(),
        }),
      });
    } catch (error) {
      console.error('Error marking session complete:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSubjectIcon = (subject: string) => {
    if (!subject) return '📖';
    switch (subject.toLowerCase()) {
      case 'math': return '🔢';
      case 'science': return '🔬';
      case 'english': return '📚';
      case 'history': return '🏛️';
      case 'geography': return '🌍';
      default: return '📖';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-500" />
            Proactive Study Agent
            <Badge variant="secondary" className="ml-auto">
              AI-Powered
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* AI Insights */}
          {aiInsights && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start gap-2">
                <Zap className="w-4 h-4 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-blue-800 mb-1">AI Insights</h4>
                  {typeof aiInsights === 'object' && aiInsights !== null ? (
                    <ul className="text-sm text-blue-700 list-disc list-inside">
                      {Object.entries(aiInsights).map(([key, value]) => (
                        <li key={key}>
                          <span className="font-semibold capitalize">{key}:</span> {Array.isArray(value) ? value.join(', ') : String(value)}
                        </li>
                      ))}
                    </ul>
                  ) : Array.isArray(aiInsights) ? (
                    <p className="text-sm text-blue-700">{aiInsights.join(', ')}</p>
                  ) : (
                    <p className="text-sm text-blue-700">{aiInsights}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Performance Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {assignments.filter(a => a.completed).length}/{assignments.length}
              </div>
              <div className="text-sm text-green-600">Assignments Complete</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {quizData.length > 0 ? Math.round(quizData.reduce((acc, quiz) => acc + (quiz.score || 0), 0) / quizData.length) : 0}%
              </div>
              <div className="text-sm text-blue-600">Average Quiz Score</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {studySchedule.filter(s => s.completed).length}/{studySchedule.length}
              </div>
              <div className="text-sm text-purple-600">Study Sessions Done</div>
            </div>
          </div>

          {/* Study Schedule */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Optimized Study Schedule</h3>
              <Button 
                onClick={() => generateProactiveSchedule(assignments, quizData)}
                disabled={loading}
                size="sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Optimizing...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Re-optimize
                  </>
                )}
              </Button>
            </div>

            {studySchedule.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No study sessions scheduled yet.</p>
                <Button 
                  onClick={() => generateProactiveSchedule(assignments, quizData)}
                  className="mt-2"
                  disabled={loading}
                >
                  Generate Schedule
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {studySchedule.map((session) => (
                  <div 
                    key={session.id}
                    className={`p-4 border rounded-lg transition-all ${
                      session.completed 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-white border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{getSubjectIcon(session.subject)}</span>
                        <div>
                          <h4 className="font-medium">{session.subject}</h4>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="w-3 h-3" />
                            {session.duration} minutes
                            <span>•</span>
                            Due: {new Date(session.dueDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getPriorityColor(session.priority)}>
                          {session.priority} priority
                        </Badge>
                        {session.completed ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => markSessionComplete(session.id)}
                            variant="outline"
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    </div>
                    {session.quizScore !== undefined && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Recent Quiz Score</span>
                          <span className="font-medium">{session.quizScore}%</span>
                        </div>
                        <Progress value={session.quizScore} className="mt-1" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1">
              <BookOpen className="w-4 h-4 mr-2" />
              View Assignments
            </Button>
            <Button variant="outline" className="flex-1">
              <Target className="w-4 h-4 mr-2" />
              Set Goals
            </Button>
            <Button variant="outline" className="flex-1">
              <TrendingUp className="w-4 h-4 mr-2" />
              View Progress
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProactiveStudyAgent; 