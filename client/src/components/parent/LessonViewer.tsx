import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  BookOpen, 
  Clock, 
  Users, 
  Target, 
  CheckCircle2, 
  PlayCircle,
  FileText,
  Brain,
  PenTool,
  ArrowRight,
  ArrowLeft,
  X
} from "lucide-react";

interface LessonContent {
  id: number;
  title: string;
  subject: string;
  gradeLevel: string;
  duration: string;
  type: 'lesson' | 'assignment' | 'quiz';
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

interface LessonViewerProps {
  isOpen: boolean;
  onClose: () => void;
  lesson: LessonContent | null;
}

export default function LessonViewer({ isOpen, onClose, lesson }: LessonViewerProps) {
  const [currentStep, setCurrentStep] = useState(0);

  if (!lesson) return null;

  const totalSteps = lesson.content.outline.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'lesson': return BookOpen;
      case 'assignment': return PenTool;
      case 'quiz': return Brain;
      default: return FileText;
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

  const currentStepData = lesson.content.outline[currentStep];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {(() => {
                const IconComponent = getTypeIcon(lesson.type);
                return <IconComponent className={`w-6 h-6 text-${getTypeColor(lesson.type)}-500`} />;
              })()}
              <div>
                <DialogTitle className="text-xl">{lesson.title}</DialogTitle>
                <div className="flex items-center space-x-4 text-sm text-slate-600 mt-1">
                  <span>{lesson.subject}</span>
                  <span>•</span>
                  <span>{lesson.gradeLevel}</span>
                  <span>•</span>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    <span>{lesson.duration}</span>
                  </div>
                </div>
              </div>
            </div>
            <Badge variant="secondary" className={`bg-${getTypeColor(lesson.type)}-100 text-${getTypeColor(lesson.type)}-800`}>
              {lesson.type.charAt(0).toUpperCase() + lesson.type.slice(1)}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress and Navigation */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Lesson Progress</h3>
              <span className="text-sm text-slate-600">
                Step {currentStep + 1} of {totalSteps}
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentStep(Math.min(totalSteps - 1, currentStep + 1))}
                disabled={currentStep === totalSteps - 1}
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>

          <Separator />

          {/* Current Step Content */}
          <Card className="border-2 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <PlayCircle className="w-5 h-5 mr-2 text-blue-500" />
                  {currentStepData.step}
                </span>
                <Badge variant="outline" className="text-blue-700 border-blue-300">
                  {currentStepData.duration}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-700 mb-4">{currentStepData.description}</p>
              
              <div className="space-y-3">
                <h5 className="font-medium text-slate-800">Activities:</h5>
                <div className="grid gap-2">
                  {currentStepData.activities.map((activity, index) => (
                    <div key={index} className="flex items-center p-3 bg-white rounded-lg border">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">{activity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lesson Overview Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Learning Objectives */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2 text-green-500" />
                  Learning Objectives
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {lesson.content.objectives.map((objective, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{objective}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Materials Needed */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2 text-purple-500" />
                  Materials & Resources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {lesson.content.materials.map((material, index) => (
                    <li key={index} className="flex items-start">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mr-3 mt-2 flex-shrink-0" />
                      <span className="text-sm">{material}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Assessment Criteria */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-orange-500" />
                  Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h5 className="font-medium text-sm text-slate-800 mb-2">Type: {lesson.content.assessment.type}</h5>
                  </div>
                  <ul className="space-y-2">
                    {lesson.content.assessment.criteria.map((criterion, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle2 className="w-4 h-4 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{criterion}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Standards Alignment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-blue-500" />
                  Standards Alignment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {lesson.content.standards.map((standard, index) => (
                    <Badge key={index} variant="outline" className="mr-2 mb-2">
                      {standard}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Differentiation Strategies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-indigo-500" />
                Differentiation Strategies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {lesson.content.differentiation.map((strategy, index) => (
                  <div key={index} className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                    <span className="text-sm text-indigo-800">{strategy}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* All Steps Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Complete Lesson Outline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lesson.content.outline.map((step, index) => (
                  <div 
                    key={index} 
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                      index === currentStep 
                        ? 'border-blue-300 bg-blue-50' 
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                    onClick={() => setCurrentStep(index)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium">{step.step}</h5>
                      <Badge variant="outline">{step.duration}</Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{step.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {step.activities.map((activity, actIndex) => (
                        <Badge key={actIndex} variant="secondary" className="text-xs">
                          {activity}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <PlayCircle className="w-4 h-4 mr-2" />
              Start Teaching This Lesson
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}