import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  AlertTriangle, 
  Trophy, 
  StickyNote, 
  TrendingUp, 
  Activity, 
  Heart, 
  MessageCircle, 
  Calendar,
  BookOpen,
  Brain,
  Clock,
  Star,
  Bell,
  ArrowRight
} from "lucide-react";
import ArticleDialog from "@/components/ArticleDialog";

interface ParentSidebarProps {
  onSectionClick?: (section: string) => void;
}

export default function ParentSidebar({ onSectionClick }: ParentSidebarProps) {
  const [activeSection, setActiveSection] = useState("alerts");
  const [articleDialog, setArticleDialog] = useState<{isOpen: boolean, topic: string}>({isOpen: false, topic: ""});

  const { data: parentResources, isLoading: resourcesLoading } = useQuery({
    queryKey: ["/api/parent/resources/Supporting Your Child's Learning"],
    enabled: activeSection === "resources"
  });

  const handleSectionClick = (section: string) => {
    setActiveSection(section);
    onSectionClick?.(section);
  };

  const sidebarSections = [
    {
      id: "alerts",
      title: "Alerts",
      icon: AlertTriangle,
      count: 3,
      color: "red"
    },
    {
      id: "achievements",
      title: "Achievements & Notes",
      icon: Trophy,
      count: 5,
      color: "yellow"
    },
    {
      id: "academic",
      title: "Academic Progress",
      icon: TrendingUp,
      count: null,
      color: "blue"
    },
    {
      id: "activities",
      title: "Recent Activities",
      icon: Activity,
      count: 8,
      color: "green"
    },
    {
      id: "wellness",
      title: "Wellness & Mental Health",
      icon: Heart,
      count: 2,
      color: "purple"
    },
    {
      id: "communication",
      title: "Communication",
      icon: MessageCircle,
      count: 4,
      color: "indigo"
    },
    {
      id: "events",
      title: "Events",
      icon: Calendar,
      count: 2,
      color: "orange"
    },
    {
      id: "ai-interactions",
      title: "AI Questions",
      icon: Brain,
      count: null,
      color: "cyan"
    },
    {
      id: "resources",
      title: "Parent Resources",
      icon: BookOpen,
      count: null,
      color: "emerald"
    }
  ];

  const alerts = [
    {
      id: 1,
      type: "academic",
      title: "Math Quiz Score",
      message: "Alex scored 85% on the latest algebra quiz",
      time: "2 hours ago",
      priority: "medium"
    },
    {
      id: 2,
      type: "wellness",
      title: "Stress Level Alert",
      message: "Elevated stress reported in daily check-in",
      time: "1 day ago",
      priority: "high"
    },
    {
      id: 3,
      type: "assignment",
      title: "Assignment Due",
      message: "Science project due tomorrow",
      time: "6 hours ago",
      priority: "medium"
    }
  ];

  const achievements = [
    {
      id: 1,
      title: "Math Master",
      description: "Completed 10 algebra problems correctly",
      date: "Today",
      icon: "🏆"
    },
    {
      id: 2,
      title: "Consistent Learner",
      description: "Maintained daily study streak for 7 days",
      date: "Yesterday",
      icon: "⭐"
    }
  ];

  const recentActivities = [
    {
      id: 1,
      activity: "Completed Math Practice Session",
      subject: "Mathematics",
      duration: "45 minutes",
      score: "92%",
      time: "2 hours ago"
    },
    {
      id: 2,
      activity: "Submitted Science Assignment",
      subject: "Science",
      duration: "1 hour",
      score: "Pending",
      time: "4 hours ago"
    }
  ];

  const upcomingEvents = [
    {
      id: 1,
      title: "Parent-Teacher Conference",
      date: "June 25, 2025",
      time: "3:00 PM",
      type: "Meeting"
    },
    {
      id: 2,
      title: "Science Fair",
      date: "June 30, 2025",
      time: "10:00 AM",
      type: "Event"
    }
  ];

  const parentResourceTopics = [
    "Supporting Your Child's Learning",
    "Test Anxiety Management",
    "Improving Communication",
    "Academic Stress Management",
    "Digital Learning Tools"
  ];

  const renderSectionContent = () => {
    switch (activeSection) {
      case "alerts":
        return (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${
                alert.priority === "high" ? "border-l-red-500 bg-red-50" : "border-l-yellow-500 bg-yellow-50"
              }`}>
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-medium text-slate-800">{alert.title}</h4>
                  <span className="text-xs text-slate-500">{alert.time}</span>
                </div>
                <p className="text-xs text-slate-600">{alert.message}</p>
                <Button size="sm" variant="ghost" className="mt-2 h-6 px-2 text-xs">
                  View Details
                </Button>
              </div>
            ))}
          </div>
        );

      case "achievements":
        return (
          <div className="space-y-3">
            {achievements.map((achievement) => (
              <div key={achievement.id} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg">{achievement.icon}</span>
                  <h4 className="text-sm font-medium text-slate-800">{achievement.title}</h4>
                </div>
                <p className="text-xs text-slate-600 mb-2">{achievement.description}</p>
                <span className="text-xs text-slate-500">{achievement.date}</span>
              </div>
            ))}
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <h4 className="text-sm font-medium text-slate-800 mb-2">Teacher Notes</h4>
              <p className="text-xs text-slate-600">
                "Alex shows excellent problem-solving skills in math class. Keep encouraging this progress!"
              </p>
              <span className="text-xs text-slate-500">- Ms. Johnson, Math Teacher</span>
            </div>
          </div>
        );

      case "academic":
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 bg-blue-50 rounded-lg text-center">
                <p className="text-lg font-bold text-blue-600">B+</p>
                <p className="text-xs text-blue-600">Math</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg text-center">
                <p className="text-lg font-bold text-green-600">A-</p>
                <p className="text-xs text-green-600">Science</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg text-center">
                <p className="text-lg font-bold text-purple-600">B</p>
                <p className="text-xs text-purple-600">English</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg text-center">
                <p className="text-lg font-bold text-orange-600">A</p>
                <p className="text-xs text-orange-600">History</p>
              </div>
            </div>
            <Button size="sm" variant="outline" className="w-full">
              <TrendingUp className="w-3 h-3 mr-1" />
              View Full Report
            </Button>
          </div>
        );

      case "activities":
        return (
          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="p-3 bg-green-50 rounded-lg border border-green-200">
                <h4 className="text-sm font-medium text-slate-800">{activity.activity}</h4>
                <div className="flex justify-between items-center mt-2">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-600">{activity.subject}</p>
                    <p className="text-xs text-slate-500">{activity.duration}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-green-600">{activity.score}</p>
                    <p className="text-xs text-slate-500">{activity.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case "wellness":
        return (
          <div className="space-y-3">
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <h4 className="text-sm font-medium text-purple-800 mb-2">Overall Wellness</h4>
              <div className="flex justify-between items-center">
                <span className="text-xs text-purple-600">Mood: Good</span>
                <span className="text-xs text-purple-600">Stress: Low</span>
              </div>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="text-sm font-medium text-yellow-800 mb-1">Attention Needed</h4>
              <p className="text-xs text-yellow-700">Consider scheduling more breaks during study time</p>
            </div>
            <Button size="sm" variant="outline" className="w-full">
              <Heart className="w-3 h-3 mr-1" />
              View Wellness Report
            </Button>
          </div>
        );

      case "communication":
        return (
          <div className="space-y-3">
            <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
              <h4 className="text-sm font-medium text-indigo-800">Recent Messages</h4>
              <p className="text-xs text-indigo-600 mt-1">Message from Ms. Johnson about math progress</p>
              <span className="text-xs text-slate-500">2 hours ago</span>
            </div>
            <Button size="sm" variant="outline" className="w-full">
              <MessageCircle className="w-3 h-3 mr-1" />
              Send Message
            </Button>
            <Button size="sm" variant="outline" className="w-full">
              <Calendar className="w-3 h-3 mr-1" />
              Schedule Meeting
            </Button>
          </div>
        );

      case "events":
        return (
          <div className="space-y-3">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                <h4 className="text-sm font-medium text-orange-800">{event.title}</h4>
                <p className="text-xs text-orange-600">{event.date} at {event.time}</p>
                <Badge variant="outline" className="mt-1 text-xs">{event.type}</Badge>
              </div>
            ))}
            <Button size="sm" variant="outline" className="w-full">
              <Calendar className="w-3 h-3 mr-1" />
              View All Events
            </Button>
          </div>
        );

      case "ai-interactions":
        return (
          <div className="space-y-3">
            <div className="p-3 bg-cyan-50 rounded-lg border border-cyan-200">
              <h4 className="text-sm font-medium text-cyan-800 mb-2">Recent AI Questions</h4>
              <p className="text-xs text-cyan-600 mb-1">Last question: "How do I solve quadratic equations?"</p>
              <span className="text-xs text-slate-500">2 hours ago</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-blue-50 rounded text-center">
                <p className="text-sm font-bold text-blue-600">15</p>
                <p className="text-xs text-blue-600">This Week</p>
              </div>
              <div className="p-2 bg-green-50 rounded text-center">
                <p className="text-sm font-bold text-green-600">Math</p>
                <p className="text-xs text-green-600">Top Subject</p>
              </div>
            </div>
            <Button size="sm" variant="outline" className="w-full">
              <Brain className="w-3 h-3 mr-1" />
              View All Questions
            </Button>
          </div>
        );

      case "resources":
        return (
          <div className="space-y-3">
            {parentResourceTopics.map((topic, index) => (
              <div key={index} className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-sm font-medium text-emerald-800">{topic}</h4>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-6 px-2"
                    onClick={() => setArticleDialog({isOpen: true, topic: topic})}
                  >
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
            {resourcesLoading && (
              <div className="text-center py-4">
                <p className="text-xs text-slate-500">Loading AI-generated resources...</p>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-80 bg-white border-r border-slate-200 h-full overflow-hidden flex flex-col">
      {/* Sidebar Navigation */}
      <div className="p-4 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Parent Dashboard</h2>
        <div className="space-y-1">
          {sidebarSections.map((section) => {
            const IconComponent = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => handleSectionClick(section.id)}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-sm transition-colors ${
                  activeSection === section.id
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <IconComponent className="w-4 h-4" />
                  <span>{section.title}</span>
                </div>
                {section.count && (
                  <Badge variant="secondary" className="text-xs">
                    {section.count}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="mb-3">
          <h3 className="text-sm font-medium text-slate-800 capitalize">
            {sidebarSections.find(s => s.id === activeSection)?.title}
          </h3>
          <Separator className="mt-2" />
        </div>
        {renderSectionContent()}
      </div>

      <ArticleDialog
        isOpen={articleDialog.isOpen}
        onClose={() => setArticleDialog({isOpen: false, topic: ""})}
        topic={articleDialog.topic}
        audience="parent"
      />
    </div>
  );
}