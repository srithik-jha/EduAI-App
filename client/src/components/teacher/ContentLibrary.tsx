
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ContentViewer from "../ContentViewer";
import { BookOpen, FileText, ClipboardList, Calendar, Download, Share2, Play } from "lucide-react";

interface SavedContent {
  id: number;
  teacherId: number;
  type: 'lesson' | 'assignment' | 'quiz' | 'test';
  title: string;
  subject: string;
  gradeLevel: string;
  content: any;
  createdAt: string;
}

export default function ContentLibrary() {
  const [selectedType, setSelectedType] = useState("all");
  const [selectedContent, setSelectedContent] = useState<SavedContent | null>(null);
  const [isContentViewerOpen, setIsContentViewerOpen] = useState(false);

  const { data: generatedContent = [], isLoading, refetch } = useQuery({
    queryKey: ["/api/teacher/2/generated-content"],
    refetchInterval: 5000 // Refresh every 5 seconds to catch new saves
  });

  const contentArray = Array.isArray(generatedContent) ? generatedContent : [];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "lesson":
        return <BookOpen className="w-4 h-4" />;
      case "assignment":
        return <FileText className="w-4 h-4" />;
      case "quiz":
        return <ClipboardList className="w-4 h-4" />;
      case "test":
        return <ClipboardList className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "lesson":
        return "bg-blue-100 text-blue-800";
      case "assignment":
        return "bg-green-100 text-green-800";
      case "quiz":
        return "bg-yellow-100 text-yellow-800";
      case "test":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredContent = selectedType === "all" 
    ? contentArray 
    : contentArray.filter((item: SavedContent) => item.type === selectedType);

  const handleViewContent = (item: SavedContent) => {
    setSelectedContent(item);
    setIsContentViewerOpen(true);
  };

  const convertToContentViewerFormat = (item: SavedContent) => {
    if (!item.content) return null;

    // Convert the saved content to ContentViewer format
    return {
      title: item.title,
      subject: item.subject,
      gradeLevel: item.gradeLevel,
      type: item.type,
      content: {
        title: item.content.title || item.title,
        outline: item.content.outline || [],
        questions: item.type === 'quiz' && item.content.questions ? item.content.questions.map((q: any, index: number) => ({
          id: q.id || `q${index + 1}`,
          question: q.question,
          type: q.type === 'multiple-choice' ? 'multiple-choice' : 
                q.type === 'true-false' ? 'true-false' : 
                q.type === 'short-answer' ? 'short-answer' : 'essay',
          options: q.options,
          correctAnswer: q.correct || q.correctAnswer,
          points: q.points || 10,
          explanation: q.explanation || "Good job!"
        })) : undefined,
        description: item.content.description || item.content.outline?.[0]?.description,
        instructions: item.type === 'assignment' ? 
          item.content.instructions || `Complete this ${item.title} assignment.` : 
          undefined,
        totalPoints: item.content.totalPoints || (item.type === 'quiz' ? (item.content.questions?.length || 5) * 10 : 100),
        estimatedTime: item.content.estimatedTime || item.content.timeEstimate || "30 minutes"
      }
    };
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Content Library</h2>
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Refresh
          </Button>
          <div className="text-sm text-slate-600">
            {filteredContent.length} items
          </div>
        </div>
      </div>

      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All ({contentArray.length})</TabsTrigger>
          <TabsTrigger value="lesson">
            Lessons ({contentArray.filter((item: SavedContent) => item.type === "lesson").length})
          </TabsTrigger>
          <TabsTrigger value="assignment">
            Assignments ({contentArray.filter((item: SavedContent) => item.type === "assignment").length})
          </TabsTrigger>
          <TabsTrigger value="quiz">
            Quizzes ({contentArray.filter((item: SavedContent) => item.type === "quiz").length})
          </TabsTrigger>
          <TabsTrigger value="test">
            Tests ({contentArray.filter((item: SavedContent) => item.type === "test").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedType} className="space-y-4">
          {filteredContent.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-600 mb-2">
                  No {selectedType === "all" ? "content" : selectedType + "s"} yet
                </h3>
                <p className="text-slate-500">
                  Use the AI Creator to generate {selectedType === "all" ? "lessons, assignments, and quizzes" : selectedType + "s"} for your students.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredContent.map((item: SavedContent) => (
                <Card key={item.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(item.type)}
                        <Badge className={getTypeColor(item.type)}>
                          {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                        </Badge>
                      </div>
                      <div className="flex items-center text-xs text-slate-500">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <CardTitle className="text-lg leading-tight">
                      {item.title}
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">{item.subject}</span>
                      <span className="text-slate-500">{item.gradeLevel}</span>
                    </div>

                    {item.content && (
                      <div className="space-y-2">
                        {item.content.outline && (
                          <div className="text-xs text-slate-500">
                            {item.content.outline.length} sections
                          </div>
                        )}
                        {item.content.questions && (
                          <div className="text-xs text-slate-500">
                            {item.content.questions.length} questions
                          </div>
                        )}
                        {item.content.estimatedTime && (
                          <div className="text-xs text-slate-500">
                            ⏱️ {item.content.estimatedTime}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleViewContent(item)}
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Start Simulation
                      </Button>
                      <Button variant="outline" size="sm">
                        <Share2 className="w-3 h-3" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-3 h-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Content Viewer Modal */}
      {selectedContent && (
        <ContentViewer
          content={convertToContentViewerFormat(selectedContent) as any}
          isOpen={isContentViewerOpen}
          onClose={() => {
            setIsContentViewerOpen(false);
            setSelectedContent(null);
          }}
        />
      )}
    </div>
  );
}
