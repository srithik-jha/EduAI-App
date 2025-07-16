import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ContentViewer from "../ContentViewer";
import { 
  BookOpen, 
  PenTool, 
  Brain, 
  Search, 
  Filter,
  Clock,
  Users,
  Star,
  Play
} from "lucide-react";

interface ContentItem {
  id: number;
  title: string;
  subject: string;
  gradeLevel: string;
  type: 'lesson' | 'assignment' | 'quiz';
  duration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  rating: number;
  completedBy: number;
  totalStudents: number;
  tags: string[];
  content: {
    title: string;
    outline: Array<{
      step: string;
      duration: string;
      description: string;
      activities: string[];
    }>;
    objectives: string[];
    materials: string[];
    assessment: {
      type: string;
      criteria: string[];
    };
    standards: string[];
    differentiation: string[];
  };
}

export default function ContentLibrary() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const [selectedContent, setSelectedContent] = useState<ContentItem | null>(null);
  const [isContentViewerOpen, setIsContentViewerOpen] = useState(false);

  const { data: contentLibrary, isLoading } = useQuery({
    queryKey: ["/api/teacher/2/generated-content"],
  });

  const contentToDisplay: ContentItem[] = Array.isArray(contentLibrary) ? contentLibrary : [];

  const filteredContent = contentToDisplay.filter((item: ContentItem) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSubject = selectedSubject === "all" || item.subject === selectedSubject;
    const matchesType = selectedType === "all" || item.type === selectedType;
    const matchesGrade = selectedGrade === "all" || item.gradeLevel === selectedGrade;
    
    return matchesSearch && matchesSubject && matchesType && matchesGrade;
  });

  const subjects = Array.from(new Set(contentToDisplay.map((item: ContentItem) => item.subject)));
  const grades = Array.from(new Set(contentToDisplay.map((item: ContentItem) => item.gradeLevel)));

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'lesson': return BookOpen;
      case 'assignment': return PenTool;
      case 'quiz': return Brain;
      default: return BookOpen;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'lesson': return 'blue';
      case 'assignment': return 'green';
      case 'quiz': return 'purple';
      default: return 'gray';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'green';
      case 'Medium': return 'yellow';
      case 'Hard': return 'red';
      default: return 'gray';
    }
  };

  const handleViewContent = (item: ContentItem) => {
    setSelectedContent(item);
    setIsContentViewerOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Content Library</h2>
        <Badge variant="outline" className="text-slate-600">
          {filteredContent.length} items
        </Badge>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid md:grid-cols-5 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search lessons, subjects, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger>
                <SelectValue placeholder="Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects.map((subject) => (
                  <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="lesson">Lessons</SelectItem>
                <SelectItem value="assignment">Assignments</SelectItem>
                <SelectItem value="quiz">Quizzes</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedGrade} onValueChange={setSelectedGrade}>
              <SelectTrigger>
                <SelectValue placeholder="Grade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Grades</SelectItem>
                {grades.map((grade) => (
                  <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredContent.map((item: ContentItem) => {
          const IconComponent = getTypeIcon(item.type);
          const typeColor = getTypeColor(item.type);
          const difficultyColor = getDifficultyColor(item.difficulty);

          return (
            <Card key={item.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <IconComponent className={`w-5 h-5 text-${typeColor}-500`} />
                    <Badge variant="outline" className={`bg-${typeColor}-50 text-${typeColor}-700 border-${typeColor}-200`}>
                      {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                    </Badge>
                  </div>
                  <Badge variant="outline" className={`bg-${difficultyColor}-50 text-${difficultyColor}-700 border-${difficultyColor}-200`}>
                    {item.difficulty}
                  </Badge>
                </div>
                <CardTitle className="text-lg leading-tight group-hover:text-blue-600 transition-colors">
                  {item.title}
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>{item.subject}</span>
                  <span>{item.gradeLevel}</span>
                </div>

                <div className="flex items-center space-x-4 text-sm text-slate-600">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    <span>{item.duration}</span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    <span>{item.completedBy}/{item.totalStudents}</span>
                  </div>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 mr-1 text-yellow-500 fill-current" />
                    <span>{item.rating}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {item.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {item.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{item.tags.length - 3} more
                    </Badge>
                  )}
                </div>

                <Button 
                  className="w-full group-hover:bg-blue-600"
                  onClick={() => handleViewContent(item)}
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Simulation
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredContent.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-600 mb-2">No content found</h3>
            <p className="text-slate-500">Try adjusting your search criteria or filters.</p>
          </CardContent>
        </Card>
      )}

      {/* Content Viewer Modal */}
      {selectedContent && (
        <ContentViewer
          content={{
            title: selectedContent.title,
            subject: selectedContent.subject,
            gradeLevel: selectedContent.gradeLevel,
            type: selectedContent.type,
            content: {
              title: selectedContent.content.title,
              outline: selectedContent.content.outline,
              questions: selectedContent.type === 'quiz' ? [
                {
                  id: '1',
                  question: `What is the main concept of ${selectedContent.title}?`,
                  type: 'multiple-choice',
                  options: [
                    "Understanding fundamental principles",
                    "Memorizing facts only", 
                    "Completing worksheets",
                    "Taking tests"
                  ],
                  correctAnswer: 0,
                  points: 10,
                  explanation: "Understanding fundamental principles is key to mastering any subject."
                },
                {
                  id: '2', 
                  question: `True or False: ${selectedContent.title} requires critical thinking skills.`,
                  type: 'true-false',
                  correctAnswer: true,
                  points: 5,
                  explanation: "Critical thinking is essential for deep understanding."
                },
                {
                  id: '3',
                  question: `Explain how you would apply the concepts from ${selectedContent.title} in a real-world scenario.`,
                  type: 'essay',
                  points: 15,
                  explanation: "Real-world application demonstrates true understanding."
                }
              ] : undefined,
              description: selectedContent.content.outline?.[0]?.description,
              instructions: selectedContent.type === 'assignment' ? 
                `Complete the following ${selectedContent.title} assignment. Follow the outline provided and demonstrate your understanding of the key concepts.` : 
                undefined,
              totalPoints: selectedContent.type === 'quiz' ? 30 : selectedContent.type === 'assignment' ? 100 : undefined,
              estimatedTime: selectedContent.duration
            }
          }}
          isOpen={isContentViewerOpen}
          onClose={() => setIsContentViewerOpen(false)}
        />
      )}
    </div>
  );
}