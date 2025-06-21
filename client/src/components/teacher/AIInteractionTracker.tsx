import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Search, Calendar, User, Hash } from "lucide-react";
import { format } from "date-fns";

interface AIInteraction {
  id: number;
  studentId: number;
  question: string;
  response: string;
  subject: string;
  createdAt: string;
  studentName: string;
  className: string;
}

export default function AIInteractionTracker() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedClass, setSelectedClass] = useState("all");

  const { data: interactions = [], isLoading } = useQuery<AIInteraction[]>({
    queryKey: ["/api/teacher/2/ai-interactions"],
  });

  // Filter interactions based on search and filters
  const filteredInteractions = interactions.filter((interaction) => {
    const matchesSearch = interaction.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         interaction.studentName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = selectedSubject === "all" || interaction.subject === selectedSubject;
    const matchesClass = selectedClass === "all" || interaction.className === selectedClass;
    
    return matchesSearch && matchesSubject && matchesClass;
  });

  // Get unique subjects and classes for filters
  const subjects = interactions.map((i) => i.subject).filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i);
  const classes = interactions.map((i) => i.className).filter((v, i, arr) => arr.indexOf(v) === i);

  // Count interactions per student
  const studentQuestionCounts = interactions.reduce((acc: Record<string, number>, interaction) => {
    acc[interaction.studentName] = (acc[interaction.studentName] || 0) + 1;
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Student AI Interactions</h2>
        <Badge variant="secondary" className="text-sm">
          {interactions.length} total questions
        </Badge>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search questions or students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={selectedSubject} onValueChange={setSelectedSubject}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by subject" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {subjects.map((subject) => (
              <SelectItem key={subject} value={subject}>
                {subject}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by class" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {classes.map((className) => (
              <SelectItem key={className} value={className}>
                {className}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Question Count Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Question Count by Student
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(studentQuestionCounts).map(([studentName, count]) => (
              <div key={studentName} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="font-medium text-slate-700">{studentName}</span>
                <Badge variant="outline">{count} questions</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Interactions List */}
      <div className="space-y-4">
        {filteredInteractions.map((interaction) => (
          <Card key={interaction.id} className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-slate-500" />
                  <span className="font-semibold text-slate-800">{interaction.studentName}</span>
                  <Badge variant="outline" className="text-xs">
                    {interaction.className}
                  </Badge>
                  {interaction.subject && (
                    <Badge variant="secondary" className="text-xs">
                      {interaction.subject}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(interaction.createdAt), "MMM dd, yyyy 'at' HH:mm")}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-slate-700">Question:</span>
                </div>
                <p className="text-slate-600 bg-blue-50 p-3 rounded-lg border-l-2 border-blue-200">
                  {interaction.question}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="h-4 w-4 text-green-600" />
                  <span className="font-medium text-slate-700">AI Response:</span>
                </div>
                <p className="text-slate-600 bg-green-50 p-3 rounded-lg border-l-2 border-green-200">
                  {interaction.response}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {filteredInteractions.length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-500">No AI interactions found matching your filters.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}