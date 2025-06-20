import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, FileText, ClipboardList, Calendar, Download, Share2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function ContentLibrary() {
  const [selectedType, setSelectedType] = useState("all");
  const { user } = useAuth();

  const { data: generatedContent = [], isLoading } = useQuery({
    queryKey: [`/api/teacher/${user?.id || 2}/generated-content`],
    refetchInterval: 30000 // Refresh every 30 seconds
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
    : contentArray.filter((item: any) => item.type === selectedType);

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
        <div className="text-sm text-slate-600">
          {filteredContent.length} items
        </div>
      </div>

      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All Content</TabsTrigger>
          <TabsTrigger value="lesson">Lessons</TabsTrigger>
          <TabsTrigger value="assignment">Assignments</TabsTrigger>
          <TabsTrigger value="quiz">Quizzes</TabsTrigger>
          <TabsTrigger value="test">Tests</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedType} className="mt-6">
          {filteredContent.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No content yet
                </h3>
                <p className="text-gray-500 text-center">
                  Create your first {selectedType === "all" ? "content" : selectedType} using the AI Creator tools.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredContent.map((item: any) => (
                <Card key={item.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(item.type)}
                        <Badge className={getTypeColor(item.type)}>
                          {item.type}
                        </Badge>
                      </div>
                      <div className="flex space-x-1">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CardTitle className="text-lg leading-tight">
                      {item.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Subject:</span>
                        <span className="font-medium">{item.subject}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Grade:</span>
                        <span className="font-medium">{item.gradeLevel}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Created:</span>
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span className="text-xs">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      {item.content && (
                        <div className="mt-4">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full"
                            onClick={() => {
                              // Open content in modal or new page
                              console.log("Viewing content:", item);
                            }}
                          >
                            View Details
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <Card>
          <CardContent className="flex items-center p-4">
            <BookOpen className="w-8 h-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm text-slate-600">Lessons</p>
              <p className="text-2xl font-bold">
                {contentArray.filter((item: any) => item.type === "lesson").length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <FileText className="w-8 h-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm text-slate-600">Assignments</p>
              <p className="text-2xl font-bold">
                {contentArray.filter((item: any) => item.type === "assignment").length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <ClipboardList className="w-8 h-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm text-slate-600">Quizzes</p>
              <p className="text-2xl font-bold">
                {contentArray.filter((item: any) => item.type === "quiz").length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-4">
            <ClipboardList className="w-8 h-8 text-red-500 mr-3" />
            <div>
              <p className="text-sm text-slate-600">Tests</p>
              <p className="text-2xl font-bold">
                {contentArray.filter((item: any) => item.type === "test").length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}