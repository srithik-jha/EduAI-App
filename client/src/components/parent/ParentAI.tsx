import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Brain, MessageCircle, TrendingUp, Clock, BookOpen, HelpCircle } from "lucide-react";

export default function ParentAI() {
  const { data: aiInteractions, isLoading } = useQuery({
    queryKey: ["/api/parent/3/student-ai-interactions"],
  });

  const interactionStats = {
    totalQuestions: 127,
    thisWeek: 15,
    topSubject: "Mathematics",
    avgResponseTime: "2.3 seconds",
    helpfulRating: 94
  };

  const recentInteractions = [
    {
      id: 1,
      question: "How do I solve quadratic equations using the quadratic formula?",
      subject: "Mathematics",
      timestamp: "2 hours ago",
      aiResponse: "To solve quadratic equations using the quadratic formula...",
      helpful: true,
      followUpQuestions: 2
    },
    {
      id: 2,
      question: "What is photosynthesis and how does it work?",
      subject: "Science",
      timestamp: "1 day ago", 
      aiResponse: "Photosynthesis is the process by which plants convert light energy...",
      helpful: true,
      followUpQuestions: 1
    },
    {
      id: 3,
      question: "Can you explain the causes of World War I?",
      subject: "History",
      timestamp: "2 days ago",
      aiResponse: "World War I was caused by a complex set of factors including...",
      helpful: true,
      followUpQuestions: 3
    },
    {
      id: 4,
      question: "What are the main themes in Romeo and Juliet?",
      subject: "English Literature",
      timestamp: "3 days ago",
      aiResponse: "The main themes in Romeo and Juliet include love, fate...",
      helpful: true,
      followUpQuestions: 0
    }
  ];

  const subjectBreakdown = [
    { subject: "Mathematics", count: 45, percentage: 35 },
    { subject: "Science", count: 32, percentage: 25 },
    { subject: "English Literature", count: 25, percentage: 20 },
    { subject: "History", count: 15, percentage: 12 },
    { subject: "Other", count: 10, percentage: 8 }
  ];

  const learningPatterns = [
    {
      pattern: "Study Time Preference",
      insight: "Alex tends to ask more questions between 3-5 PM",
      recommendation: "Consider scheduling focused study time during peak curiosity hours"
    },
    {
      pattern: "Question Complexity",
      insight: "Questions have increased in complexity over the past month",
      recommendation: "This shows growing critical thinking skills - encourage deeper exploration"
    },
    {
      pattern: "Subject Correlation",
      insight: "Math questions often followed by science questions",
      recommendation: "Alex enjoys connecting mathematical concepts to real-world applications"
    }
  ];

  const getSubjectColor = (subject: string) => {
    switch (subject) {
      case "Mathematics": return "blue";
      case "Science": return "green";
      case "English Literature": return "purple";
      case "History": return "orange";
      default: return "gray";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading AI interaction data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">AI Learning Assistant Insights</h2>
        <p className="text-slate-600">Track how Alex interacts with AI tutoring and learning support</p>
      </div>

      {/* Statistics Overview */}
      <Card className="bg-gradient-to-r from-cyan-50 to-blue-50 border-cyan-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-cyan-800 mb-1">AI Interaction Summary</h3>
              <p className="text-cyan-600 text-sm">Alex's learning engagement with AI assistant</p>
            </div>
            <div className="p-3 rounded-lg bg-white/50">
              <Brain className="w-8 h-8 text-cyan-600" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <p className="text-2xl font-bold text-cyan-800">{interactionStats.totalQuestions}</p>
              <p className="text-xs text-cyan-600">Total Questions</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <p className="text-2xl font-bold text-cyan-800">{interactionStats.thisWeek}</p>
              <p className="text-xs text-cyan-600">This Week</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <p className="text-lg font-bold text-cyan-800">{interactionStats.topSubject}</p>
              <p className="text-xs text-cyan-600">Top Subject</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <p className="text-lg font-bold text-cyan-800">{interactionStats.avgResponseTime}</p>
              <p className="text-xs text-cyan-600">Avg Response</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <p className="text-2xl font-bold text-cyan-800">{interactionStats.helpfulRating}%</p>
              <p className="text-xs text-cyan-600">Helpful Rating</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Questions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent AI Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentInteractions.map((interaction) => {
              const subjectColor = getSubjectColor(interaction.subject);
              
              return (
                <div key={interaction.id} className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant="outline" className={`text-${subjectColor}-700 border-${subjectColor}-300`}>
                      {interaction.subject}
                    </Badge>
                    <span className="text-xs text-slate-500 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {interaction.timestamp}
                    </span>
                  </div>
                  
                  <h4 className="font-medium text-slate-800 mb-2">{interaction.question}</h4>
                  <p className="text-sm text-slate-600 mb-3 line-clamp-2">{interaction.aiResponse}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge variant={interaction.helpful ? "default" : "secondary"} className="text-xs">
                        {interaction.helpful ? "Helpful" : "Needs Review"}
                      </Badge>
                      {interaction.followUpQuestions > 0 && (
                        <span className="text-xs text-slate-500">
                          +{interaction.followUpQuestions} follow-up questions
                        </span>
                      )}
                    </div>
                    <Button size="sm" variant="ghost">
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
            
            <Button variant="outline" className="w-full">
              View All Questions
            </Button>
          </CardContent>
        </Card>

        {/* Subject Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Questions by Subject</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {subjectBreakdown.map((item) => {
              const color = getSubjectColor(item.subject);
              
              return (
                <div key={item.subject} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full bg-${color}-500`}></div>
                    <span className="font-medium text-slate-800">{item.subject}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-slate-600">{item.count} questions</span>
                    <span className="text-xs text-slate-500">({item.percentage}%)</span>
                  </div>
                </div>
              );
            })}
            
            <div className="pt-4">
              <Button variant="outline" className="w-full">
                <TrendingUp className="w-4 h-4 mr-2" />
                View Detailed Analytics
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Learning Patterns */}
      <Card>
        <CardHeader>
          <CardTitle>AI Learning Insights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {learningPatterns.map((pattern, index) => (
            <div key={index} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
              <h4 className="font-medium text-slate-800 mb-2">{pattern.pattern}</h4>
              <p className="text-sm text-slate-600 mb-2">{pattern.insight}</p>
              <p className="text-sm text-blue-600 font-medium">{pattern.recommendation}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* AI Safety & Guidelines */}
      <Card className="bg-amber-50 border-amber-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 rounded-lg bg-amber-100">
              <HelpCircle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-800">AI Learning Guidelines</h3>
              <p className="text-sm text-amber-600">How Alex is using AI responsibly for learning</p>
            </div>
          </div>
          <div className="space-y-2 text-sm text-amber-700">
            <p>• AI provides guidance and explanations, not direct answers</p>
            <p>• Critical thinking and problem-solving skills are encouraged</p>
            <p>• All interactions are monitored for educational appropriateness</p>
            <p>• Parents can review any AI conversation at any time</p>
          </div>
          <div className="flex space-x-3 mt-4">
            <Button variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100">
              Review AI Guidelines
            </Button>
            <Button variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100">
              Set Usage Limits
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}