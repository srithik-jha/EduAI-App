import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Play, Book, Users, CheckCircle } from "lucide-react";

interface AICreatorProps {
  type: string;
  children: React.ReactNode;
}

export default function AICreator({ type, children }: AICreatorProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    subject: "",
    gradeLevel: "",
    topic: "",
    objectives: "",
    duration: "",
    state: "",
    standards: []
  });
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const { data: classesData } = useQuery({ queryKey: ["/api/teacher/2/classes"] });
  const classes = Array.isArray(classesData) ? classesData : [];
  const { toast } = useToast();

  const generateContentMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/ai/generate-content", { 
      ...data, 
      type,
      teacherId: 2 // Current teacher ID
    }),
    onSuccess: (response) => {
      response.json().then(content => {
        setGeneratedContent(content);
        toast({
          title: "Content generated successfully!",
          description: `Your ${type} has been created with AI assistance.`
        });
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "There was an error generating the content. Please try again.",
        variant: "destructive"
      });
    }
  });

  const saveContentMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/teacher/2/save-content", {
      type,
      title: generatedContent.title,
      subject: formData.subject,
      gradeLevel: formData.gradeLevel,
      content: generatedContent,
      classIds: data.classIds
    }),
    onSuccess: () => {
      toast({
        title: "Content saved successfully!",
        description: `Your ${type} has been saved to your content library.`
      });
      setOpen(false);
      setGeneratedContent(null);
      setFormData({
        subject: "",
        gradeLevel: "",
        topic: "",
        objectives: "",
        duration: "",
        state: "",
        standards: []
      });
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "There was an error saving the content. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleClassSelect = (classId: string) => {
    setSelectedClassIds(prev =>
      prev.includes(classId) ? prev.filter(id => id !== classId) : [...prev, classId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedClassIds.length === 0) {
      toast({ title: "Select at least one class", variant: "destructive" });
      return;
    }
    generateContentMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveContent = () => {
    if (generatedContent) {
      saveContentMutation.mutate({ classIds: selectedClassIds });
    }
  };

  const getTitle = () => {
    switch (type) {
      case "lesson": return "AI Lesson Creator";
      case "assignment": return "AI Assignment Creator";
      case "quiz": return "AI Quiz Creator";
      default: return "AI Content Creator";
    }
  };

  const renderGeneratedContent = () => {
    if (!generatedContent) return null;

    if (type === "lesson") {
      return (
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-800">{generatedContent.title}</h3>
          <div className="space-y-2">
            {generatedContent.outline?.map((step: any, index: number) => (
              <div key={index} className="flex items-center p-2 bg-slate-50 rounded">
                <Play className="w-4 h-4 text-edu-blue mr-2" />
                <div className="flex-1">
                  <span className="font-medium">{step.step}</span>
                  <span className="text-sm text-slate-600 ml-2">({step.duration})</span>
                </div>
              </div>
            ))}
          </div>
          {generatedContent.materials && (
            <div>
              <h4 className="font-medium text-slate-800 mb-2">Materials Needed:</h4>
              <ul className="list-disc list-inside text-sm text-slate-600">
                {generatedContent.materials.map((material: string, index: number) => (
                  <li key={index}>{material}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }

    if (type === "assignment") {
      return (
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-800">{generatedContent.title}</h3>
          <p className="text-sm text-slate-600">{generatedContent.instructions}</p>
          <div className="space-y-3">
            {generatedContent.questions?.map((question: any, index: number) => (
              <div key={index} className="p-3 bg-slate-50 rounded">
                <div className="flex items-center mb-2">
                  <span className="bg-edu-blue text-white px-2 py-1 rounded text-xs mr-2">
                    {question.type}
                  </span>
                  <span className="text-sm font-medium">Question {index + 1}</span>
                </div>
                <p className="text-sm text-slate-700">{question.question}</p>
                {question.options && (
                  <ul className="mt-2 text-xs text-slate-600">
                    {question.options.map((option: string, optIndex: number) => (
                      <li key={optIndex}>• {option}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (type === "quiz") {
      return (
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-800">{generatedContent.title}</h3>
          <div className="space-y-3">
            {generatedContent.questions?.map((question: any, index: number) => (
              <div key={index} className="p-3 bg-slate-50 rounded">
                <div className="flex items-center justify-between mb-2">
                  <span className="bg-edu-green text-white px-2 py-1 rounded text-xs">
                    {question.type}
                  </span>
                  {question.correct !== undefined && (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  )}
                </div>
                <p className="text-sm text-slate-700">{question.question}</p>
                {question.options && (
                  <ul className="mt-2 text-xs text-slate-600">
                    {question.options.map((option: string, optIndex: number) => (
                      <li key={optIndex} className={question.correct === optIndex ? "font-semibold" : ""}>
                        • {option}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          {generatedContent.timeLimit && (
            <p className="text-sm text-slate-600">
              Time limit: {generatedContent.timeLimit} minutes
            </p>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getTitle()}</DialogTitle>
        </DialogHeader>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-sm font-semibold text-slate-800">Assign to Classes</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {classes.map((cls: any) => (
                    <Button
                      key={cls.id}
                      type="button"
                      variant={selectedClassIds.includes(cls.id) ? "default" : "outline"}
                      onClick={() => handleClassSelect(cls.id)}
                      className="text-xs px-3 py-1"
                    >
                      {cls.name}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-sm font-semibold text-slate-800">Subject</Label>
                <Select value={formData.subject} onValueChange={(value) => handleInputChange("subject", value)}>
                  <SelectTrigger className="w-full mt-1">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="History">History</SelectItem>
                    <SelectItem value="Art">Art</SelectItem>
                    <SelectItem value="Physical Education">Physical Education</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-slate-800">Grade Level</Label>
                <Select value={formData.gradeLevel} onValueChange={(value) => handleInputChange("gradeLevel", value)}>
                  <SelectTrigger className="w-full mt-1">
                    <SelectValue placeholder="Select grade level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1st Grade</SelectItem>
                    <SelectItem value="2">2nd Grade</SelectItem>
                    <SelectItem value="3">3rd Grade</SelectItem>
                    <SelectItem value="4">4th Grade</SelectItem>
                    <SelectItem value="5">5th Grade</SelectItem>
                    <SelectItem value="6">6th Grade</SelectItem>
                    <SelectItem value="7">7th Grade</SelectItem>
                    <SelectItem value="8">8th Grade</SelectItem>
                    <SelectItem value="9">9th Grade</SelectItem>
                    <SelectItem value="10">10th Grade</SelectItem>
                    <SelectItem value="11">11th Grade</SelectItem>
                    <SelectItem value="12">12th Grade</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-slate-800">Topic</Label>
                <Input
                  placeholder="e.g., Quadratic Equations"
                  value={formData.topic}
                  onChange={(e) => handleInputChange("topic", e.target.value)}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-slate-800">Learning Objectives</Label>
                <Textarea
                  placeholder="Describe what students should learn..."
                  rows={4}
                  value={formData.objectives}
                  onChange={(e) => handleInputChange("objectives", e.target.value)}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label className="text-sm font-semibold text-slate-800">State Standards</Label>
                <Select value={formData.state} onValueChange={(value) => handleInputChange("state", value)}>
                  <SelectTrigger className="w-full mt-1">
                    <SelectValue placeholder="Select state for standards alignment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="common-core">Common Core Standards</SelectItem>
                    <SelectItem value="ngss">Next Generation Science Standards (NGSS)</SelectItem>
                    <SelectItem value="alabama">Alabama</SelectItem>
                    <SelectItem value="alaska">Alaska</SelectItem>
                    <SelectItem value="arizona">Arizona</SelectItem>
                    <SelectItem value="arkansas">Arkansas</SelectItem>
                    <SelectItem value="california">California</SelectItem>
                    <SelectItem value="colorado">Colorado</SelectItem>
                    <SelectItem value="connecticut">Connecticut</SelectItem>
                    <SelectItem value="delaware">Delaware</SelectItem>
                    <SelectItem value="district-of-columbia">District of Columbia</SelectItem>
                    <SelectItem value="florida">Florida</SelectItem>
                    <SelectItem value="georgia">Georgia</SelectItem>
                    <SelectItem value="hawaii">Hawaii</SelectItem>
                    <SelectItem value="idaho">Idaho</SelectItem>
                    <SelectItem value="illinois">Illinois</SelectItem>
                    <SelectItem value="indiana">Indiana</SelectItem>
                    <SelectItem value="iowa">Iowa</SelectItem>
                    <SelectItem value="kansas">Kansas</SelectItem>
                    <SelectItem value="kentucky">Kentucky</SelectItem>
                    <SelectItem value="louisiana">Louisiana</SelectItem>
                    <SelectItem value="maine">Maine</SelectItem>
                    <SelectItem value="maryland">Maryland</SelectItem>
                    <SelectItem value="massachusetts">Massachusetts</SelectItem>
                    <SelectItem value="michigan">Michigan</SelectItem>
                    <SelectItem value="minnesota">Minnesota</SelectItem>
                    <SelectItem value="mississippi">Mississippi</SelectItem>
                    <SelectItem value="missouri">Missouri</SelectItem>
                    <SelectItem value="montana">Montana</SelectItem>
                    <SelectItem value="nebraska">Nebraska</SelectItem>
                    <SelectItem value="nevada">Nevada</SelectItem>
                    <SelectItem value="new-hampshire">New Hampshire</SelectItem>
                    <SelectItem value="new-jersey">New Jersey</SelectItem>
                    <SelectItem value="new-mexico">New Mexico</SelectItem>
                    <SelectItem value="new-york">New York</SelectItem>
                    <SelectItem value="north-carolina">North Carolina</SelectItem>
                    <SelectItem value="north-dakota">North Dakota</SelectItem>
                    <SelectItem value="ohio">Ohio</SelectItem>
                    <SelectItem value="oklahoma">Oklahoma</SelectItem>
                    <SelectItem value="oregon">Oregon</SelectItem>
                    <SelectItem value="pennsylvania">Pennsylvania</SelectItem>
                    <SelectItem value="rhode-island">Rhode Island</SelectItem>
                    <SelectItem value="south-carolina">South Carolina</SelectItem>
                    <SelectItem value="south-dakota">South Dakota</SelectItem>
                    <SelectItem value="tennessee">Tennessee</SelectItem>
                    <SelectItem value="texas">Texas</SelectItem>
                    <SelectItem value="utah">Utah</SelectItem>
                    <SelectItem value="vermont">Vermont</SelectItem>
                    <SelectItem value="virginia">Virginia</SelectItem>
                    <SelectItem value="washington">Washington</SelectItem>
                    <SelectItem value="west-virginia">West Virginia</SelectItem>
                    <SelectItem value="wisconsin">Wisconsin</SelectItem>
                    <SelectItem value="wyoming">Wyoming</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {type === "lesson" && (
                <div>
                  <Label className="text-sm font-semibold text-slate-800">Duration (minutes)</Label>
                  <Input
                    type="number"
                    placeholder="45"
                    value={formData.duration}
                    onChange={(e) => handleInputChange("duration", e.target.value)}
                    className="mt-1"
                  />
                </div>
              )}
              
              <Button 
                type="submit" 
                className="w-full bg-edu-green hover:bg-edu-green/90 text-white py-3"
                disabled={generateContentMutation.isPending || !formData.subject || !formData.topic}
              >
                {generateContentMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Generate with AI
              </Button>
            </form>
          </div>
          
          <div className="bg-slate-50 rounded-lg p-6">
            <h3 className="font-semibold text-slate-800 mb-4">AI Preview</h3>
            <Card className="border">
              <CardContent className="p-4">
                {generateContentMutation.isPending ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-edu-blue mx-auto mb-4" />
                    <p className="text-sm text-slate-600">Generating content...</p>
                  </div>
                ) : generatedContent ? (
                  renderGeneratedContent()
                ) : (
                  <div>
                    <p className="text-sm text-slate-600 mb-3">Generated content will appear here...</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center">
                        <Play className="w-4 h-4 text-edu-blue mr-2" />
                        <span>{type === "lesson" ? "Lesson introduction (5 min)" : "Content structure"}</span>
                      </div>
                      <div className="flex items-center">
                        <Book className="w-4 h-4 text-edu-green mr-2" />
                        <span>{type === "lesson" ? "Core concepts (20 min)" : "Main content"}</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-4 h-4 text-edu-orange mr-2" />
                        <span>{type === "lesson" ? "Interactive activity (15 min)" : "Interactive elements"}</span>
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-edu-purple mr-2" />
                        <span>{type === "lesson" ? "Assessment (5 min)" : "Evaluation"}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {generatedContent && (
              <div className="mt-4 flex gap-2">
                <Button 
                  className="flex-1 bg-edu-blue hover:bg-edu-blue/90 text-white"
                  onClick={handleSaveContent}
                  disabled={saveContentMutation.isPending}
                >
                  {saveContentMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save {type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
                <Button variant="outline" onClick={() => setGeneratedContent(null)}>
                  Reset
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
