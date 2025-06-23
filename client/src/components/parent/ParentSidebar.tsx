import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Trophy, 
  TrendingUp, 
  Activity, 
  Heart, 
  MessageCircle, 
  Calendar,
  BookOpen,
  Brain,
  Library,
  FileText
} from "lucide-react";
import ArticleDialog from "@/components/ArticleDialog";

interface ParentSidebarProps {
  onSectionClick: (section: string) => void;
  activeSection: string;
}

export default function ParentSidebar({ onSectionClick, activeSection }: ParentSidebarProps) {
  const [articleDialog, setArticleDialog] = useState<{isOpen: boolean, topic: string}>({isOpen: false, topic: ""});

  const handleSectionClick = (section: string) => {
    onSectionClick(section);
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
      id: "assignments-lessons",
      title: "Assignments & Lessons",
      icon: FileText,
      count: 12,
      color: "blue"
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
      title: "Wellness Center",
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
      id: "content-library",
      title: "Content Library",
      icon: Library,
      count: null,
      color: "indigo"
    },
    {
      id: "resources",
      title: "Parent Resources",
      icon: BookOpen,
      count: null,
      color: "emerald"
    }
  ];





  return (
    <div className="w-80 bg-white border-r border-slate-200 h-full overflow-hidden flex flex-col">
      {/* Sidebar Navigation */}
      <div className="p-4">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Parent Dashboard</h2>
        <div className="space-y-1">
          {sidebarSections.map((section) => {
            const IconComponent = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => handleSectionClick(section.id)}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-sm transition-colors ${
                  activeSection === section.id
                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <IconComponent className="w-5 h-5" />
                  <span className="font-medium">{section.title}</span>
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

      <ArticleDialog
        isOpen={articleDialog.isOpen}
        onClose={() => setArticleDialog({isOpen: false, topic: ""})}
        topic={articleDialog.topic}
        audience="parent"
      />
    </div>
  );
}