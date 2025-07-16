import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Brain, Eye, Headphones, PenTool, Users, BookOpen, ClipboardCheck } from "lucide-react";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";

interface AssessmentFormData {
  learningStyle: string;
  preferredMethods: string[];
  pace: string;
  subjects: string[];
  goals: string;
  challenges: string;
  timePreference: string;
}

export default function Assessment() {
  const [formData, setFormData] = useState<AssessmentFormData>({
    learningStyle: "",
    preferredMethods: [],
    pace: "",
    subjects: [],
    goals: "",
    challenges: "",
    timePreference: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleLearningStyleChange = (value: string) => {
    setFormData(prev => ({ ...prev, learningStyle: value }));
  };

  const handleMethodChange = (method: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      preferredMethods: checked 
        ? [...prev.preferredMethods, method]
        : prev.preferredMethods.filter(m => m !== method)
    }));
  };

  const handleSubjectChange = (subject: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      subjects: checked 
        ? [...prev.subjects, subject]
        : prev.subjects.filter(s => s !== subject)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Assessment Complete!",
        description: "Your learning preferences have been saved and will be used to personalize your experience.",
      });

      // Reset form
      setFormData({
        learningStyle: "",
        preferredMethods: [],
        pace: "",
        subjects: [],
        goals: "",
        challenges: "",
        timePreference: ""
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save assessment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 relative">
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <ClipboardCheck className="w-5 h-5 mr-2" />
            Assessments & Tests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Learning Style */}
            <div className="space-y-3">
              <Label className="text-base font-medium">How do you learn best?</Label>
              <RadioGroup value={formData.learningStyle} onValueChange={handleLearningStyleChange}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="visual" id="visual" />
                  <Label htmlFor="visual" className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Visual - I prefer diagrams, charts, and images
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="auditory" id="auditory" />
                  <Label htmlFor="auditory" className="flex items-center gap-2">
                    <Headphones className="h-4 w-4" />
                    Auditory - I learn better through listening and discussion
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="kinesthetic" id="kinesthetic" />
                  <Label htmlFor="kinesthetic" className="flex items-center gap-2">
                    <PenTool className="h-4 w-4" />
                    Kinesthetic - I learn by doing and hands-on activities
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="reading" id="reading" />
                  <Label htmlFor="reading" className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Reading/Writing - I prefer text-based learning
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Preferred Methods */}
            <div className="space-y-3">
              <Label className="text-base font-medium">What learning methods do you enjoy? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  "Interactive games",
                  "Video lessons",
                  "Practice exercises",
                  "Group projects",
                  "Solo study",
                  "Quizzes",
                  "Real-world examples",
                  "Step-by-step tutorials"
                ].map(method => (
                  <div key={method} className="flex items-center space-x-2">
                    <Checkbox 
                      id={method}
                      checked={formData.preferredMethods.includes(method)}
                      onCheckedChange={(checked) => handleMethodChange(method, checked as boolean)}
                    />
                    <Label htmlFor={method} className="text-sm">{method}</Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Learning Pace */}
            <div className="space-y-3">
              <Label className="text-base font-medium">What's your preferred learning pace?</Label>
              <Select value={formData.pace} onValueChange={(value) => setFormData(prev => ({ ...prev, pace: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your pace" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="slow">Slow and steady - I like to take my time</SelectItem>
                  <SelectItem value="moderate">Moderate - I like a balanced approach</SelectItem>
                  <SelectItem value="fast">Fast - I like to move quickly through material</SelectItem>
                  <SelectItem value="variable">Variable - It depends on the subject</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Favorite Subjects */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Which subjects interest you most? (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  "Mathematics",
                  "Science",
                  "English/Language Arts",
                  "History",
                  "Art",
                  "Music",
                  "Physical Education",
                  "Technology"
                ].map(subject => (
                  <div key={subject} className="flex items-center space-x-2">
                    <Checkbox 
                      id={subject}
                      checked={formData.subjects.includes(subject)}
                      onCheckedChange={(checked) => handleSubjectChange(subject, checked as boolean)}
                    />
                    <Label htmlFor={subject} className="text-sm">{subject}</Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Time Preference */}
            <div className="space-y-3">
              <Label className="text-base font-medium">When do you focus best?</Label>
              <Select value={formData.timePreference} onValueChange={(value) => setFormData(prev => ({ ...prev, timePreference: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your best time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning - I'm most alert in the morning</SelectItem>
                  <SelectItem value="afternoon">Afternoon - I focus best in the afternoon</SelectItem>
                  <SelectItem value="evening">Evening - I prefer studying in the evening</SelectItem>
                  <SelectItem value="flexible">Flexible - Any time works for me</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Goals */}
            <div className="space-y-3">
              <Label htmlFor="goals" className="text-base font-medium">What are your learning goals?</Label>
              <Textarea
                id="goals"
                placeholder="Tell us what you want to achieve..."
                value={formData.goals}
                onChange={(e) => setFormData(prev => ({ ...prev, goals: e.target.value }))}
                className="min-h-[100px]"
              />
            </div>

            {/* Challenges */}
            <div className="space-y-3">
              <Label htmlFor="challenges" className="text-base font-medium">What challenges do you face in learning?</Label>
              <Textarea
                id="challenges"
                placeholder="Share any difficulties or areas where you need extra help..."
                value={formData.challenges}
                onChange={(e) => setFormData(prev => ({ ...prev, challenges: e.target.value }))}
                className="min-h-[100px]"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-edu-purple hover:bg-edu-purple/90"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving Assessment..." : "Complete Assessment"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Assessment Agent Widget */}
      <AgentWidget 
        type="study"
        icon={<Brain className="w-5 h-5 text-purple-500" />}
        label="Assessment Agent"
      />
    </div>
  );
}