import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Calendar, 
  Clock, 
  Plus, 
  X, 
  Brain,
  Target,
  Zap,
  BookOpen,
  Coffee,
  Moon,
  Utensils,
  Dumbbell,
  Users,
  Music,
  GamepadIcon,
  CheckCircle2,
  AlertCircle,
  Sparkles
} from "lucide-react";

interface TimeBlock {
  id: string;
  title: string;
  type: 'fixed' | 'flexible' | 'preference';
  startTime: string;
  endTime: string;
  days: string[];
  priority: 'high' | 'medium' | 'low';
  category: string;
  description?: string;
}

interface ScheduleGoal {
  id: string;
  subject: string;
  hoursPerWeek: number;
  priority: 'high' | 'medium' | 'low';
  deadline?: string;
  type: 'study' | 'assignment' | 'practice' | 'exam-prep';
}

interface GeneratedSchedule {
  day: string;
  blocks: Array<{
    time: string;
    duration: string;
    activity: string;
    type: string;
    priority: string;
    tips: string[];
  }>;
}

export default function SmartScheduler() {
  const [activeTab, setActiveTab] = useState("input");
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>([]);
  const [scheduleGoals, setScheduleGoals] = useState<ScheduleGoal[]>([]);
  const [generatedSchedule, setGeneratedSchedule] = useState<GeneratedSchedule[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Form states
  const [newBlockTitle, setNewBlockTitle] = useState("");
  const [newBlockType, setNewBlockType] = useState("fixed");
  const [newBlockStart, setNewBlockStart] = useState("");
  const [newBlockEnd, setNewBlockEnd] = useState("");
  const [newBlockDays, setNewBlockDays] = useState<string[]>([]);
  const [newBlockCategory, setNewBlockCategory] = useState("");
  const [newBlockPriority, setNewBlockPriority] = useState("medium");
  const [newBlockDescription, setNewBlockDescription] = useState("");

  const [newGoalSubject, setNewGoalSubject] = useState("");
  const [newGoalHours, setNewGoalHours] = useState("");
  const [newGoalPriority, setNewGoalPriority] = useState("medium");
  const [newGoalType, setNewGoalType] = useState("study");
  const [newGoalDeadline, setNewGoalDeadline] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  
  const categories = [
    { id: "sleep", label: "Sleep", icon: Moon, color: "purple" },
    { id: "meals", label: "Meals", icon: Utensils, color: "orange" },
    { id: "exercise", label: "Exercise", icon: Dumbbell, color: "green" },
    { id: "study", label: "Study Time", icon: BookOpen, color: "blue" },
    { id: "classes", label: "Classes", icon: Users, color: "indigo" },
    { id: "breaks", label: "Breaks", icon: Coffee, color: "yellow" },
    { id: "entertainment", label: "Entertainment", icon: GamepadIcon, color: "pink" },
    { id: "music", label: "Music Practice", icon: Music, color: "cyan" },
    { id: "other", label: "Other", icon: Clock, color: "gray" }
  ];

  const addTimeBlock = () => {
    if (!newBlockTitle || !newBlockStart || !newBlockEnd || newBlockDays.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields for the time block.",
        variant: "destructive"
      });
      return;
    }

    const newBlock: TimeBlock = {
      id: Date.now().toString(),
      title: newBlockTitle,
      type: newBlockType as 'fixed' | 'flexible' | 'preference',
      startTime: newBlockStart,
      endTime: newBlockEnd,
      days: newBlockDays,
      priority: newBlockPriority as 'high' | 'medium' | 'low',
      category: newBlockCategory,
      description: newBlockDescription
    };

    setTimeBlocks([...timeBlocks, newBlock]);
    
    // Reset form
    setNewBlockTitle("");
    setNewBlockStart("");
    setNewBlockEnd("");
    setNewBlockDays([]);
    setNewBlockCategory("");
    setNewBlockDescription("");
    
    toast({
      title: "Time Block Added",
      description: "Your time block has been added to the schedule."
    });
  };

  const addScheduleGoal = () => {
    if (!newGoalSubject || !newGoalHours) {
      toast({
        title: "Missing Information",
        description: "Please fill in subject and hours per week.",
        variant: "destructive"
      });
      return;
    }

    const newGoal: ScheduleGoal = {
      id: Date.now().toString(),
      subject: newGoalSubject,
      hoursPerWeek: parseInt(newGoalHours),
      priority: newGoalPriority as 'high' | 'medium' | 'low',
      deadline: newGoalDeadline || undefined,
      type: newGoalType as 'study' | 'assignment' | 'practice' | 'exam-prep'
    };

    setScheduleGoals([...scheduleGoals, newGoal]);
    
    // Reset form
    setNewGoalSubject("");
    setNewGoalHours("");
    setNewGoalDeadline("");
    
    toast({
      title: "Goal Added",
      description: "Your learning goal has been added."
    });
  };

  const generateSchedule = async () => {
    if (timeBlocks.length === 0 || scheduleGoals.length === 0) {
      toast({
        title: "Insufficient Data",
        description: "Please add at least one time block and one learning goal.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    setActiveTab("schedule");

    try {
      // Simulate AI schedule generation
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockSchedule: GeneratedSchedule[] = [
        {
          day: "Monday",
          blocks: [
            {
              time: "6:30 AM",
              duration: "30 min",
              activity: "Morning Exercise",
              type: "exercise",
              priority: "medium",
              tips: ["Start with light stretching", "Stay hydrated"]
            },
            {
              time: "7:00 AM",
              duration: "45 min",
              activity: "Breakfast & Prep",
              type: "meals",
              priority: "high",
              tips: ["Protein-rich breakfast for focus", "Pack study materials"]
            },
            {
              time: "9:00 AM",
              duration: "2 hours",
              activity: "Mathematics Study Session",
              type: "study",
              priority: "high",
              tips: ["Use Pomodoro technique", "Take notes actively", "Practice problems"]
            },
            {
              time: "11:00 AM",
              duration: "15 min",
              activity: "Active Break",
              type: "breaks",
              priority: "medium",
              tips: ["Walk outside", "Deep breathing exercises"]
            },
            {
              time: "2:00 PM",
              duration: "1.5 hours",
              activity: "Science Lab Review",
              type: "study",
              priority: "high",
              tips: ["Review lab procedures", "Understand concepts"]
            }
          ]
        },
        {
          day: "Tuesday",
          blocks: [
            {
              time: "6:30 AM",
              duration: "30 min",
              activity: "Morning Exercise",
              type: "exercise",
              priority: "medium",
              tips: ["Cardio for brain function", "Music for motivation"]
            },
            {
              time: "8:00 AM",
              duration: "1 hour",
              activity: "English Reading",
              type: "study",
              priority: "medium",
              tips: ["Read actively", "Take notes on themes", "Vocabulary building"]
            },
            {
              time: "10:00 AM",
              duration: "2 hours",
              activity: "Assignment Work Time",
              type: "assignment",
              priority: "high",
              tips: ["Prioritize by deadline", "Break into smaller tasks", "Seek help if needed"]
            }
          ]
        }
      ];

      setGeneratedSchedule(mockSchedule);
      
      toast({
        title: "Schedule Generated",
        description: "Your personalized study schedule has been created!"
      });
      
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to generate schedule. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const removeTimeBlock = (id: string) => {
    setTimeBlocks(timeBlocks.filter(block => block.id !== id));
  };

  const removeGoal = (id: string) => {
    setScheduleGoals(scheduleGoals.filter(goal => goal.id !== id));
  };

  const toggleDay = (day: string) => {
    if (newBlockDays.includes(day)) {
      setNewBlockDays(newBlockDays.filter(d => d !== day));
    } else {
      setNewBlockDays([...newBlockDays, day]);
    }
  };

  const getCategoryInfo = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId) || categories[categories.length - 1];
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red';
      case 'medium': return 'yellow';
      case 'low': return 'green';
      default: return 'gray';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">AI Smart Scheduler</h2>
          <p className="text-slate-600">Let AI create your perfect study schedule</p>
        </div>
        <Button 
          onClick={generateSchedule}
          disabled={timeBlocks.length === 0 || scheduleGoals.length === 0 || isGenerating}
          className="bg-purple-600 hover:bg-purple-700"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {isGenerating ? "Generating..." : "Generate Schedule"}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="input" className="flex items-center">
            <Plus className="w-4 h-4 mr-2" />
            Input Data
          </TabsTrigger>
          <TabsTrigger value="review" className="flex items-center">
            <Target className="w-4 h-4 mr-2" />
            Review
          </TabsTrigger>
          <TabsTrigger value="schedule" className="flex items-center" disabled={generatedSchedule.length === 0 && !isGenerating}>
            <Calendar className="w-4 h-4 mr-2" />
            AI Schedule
          </TabsTrigger>
        </TabsList>

        <TabsContent value="input" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Time Blocks Input */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-blue-500" />
                  Add Time Blocks
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3">
                  <div>
                    <Label htmlFor="block-title">Activity Title</Label>
                    <Input
                      id="block-title"
                      placeholder="e.g., Math Class, Sleep, Exercise"
                      value={newBlockTitle}
                      onChange={(e) => setNewBlockTitle(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="block-start">Start Time</Label>
                      <Input
                        id="block-start"
                        type="time"
                        value={newBlockStart}
                        onChange={(e) => setNewBlockStart(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="block-end">End Time</Label>
                      <Input
                        id="block-end"
                        type="time"
                        value={newBlockEnd}
                        onChange={(e) => setNewBlockEnd(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Category</Label>
                    <Select value={newBlockCategory} onValueChange={setNewBlockCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => {
                          const IconComponent = category.icon;
                          return (
                            <SelectItem key={category.id} value={category.id}>
                              <div className="flex items-center">
                                <IconComponent className="w-4 h-4 mr-2" />
                                {category.label}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Type</Label>
                      <Select value={newBlockType} onValueChange={setNewBlockType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fixed">Fixed (Cannot change)</SelectItem>
                          <SelectItem value="flexible">Flexible (Can adjust)</SelectItem>
                          <SelectItem value="preference">Preference</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Priority</Label>
                      <Select value={newBlockPriority} onValueChange={setNewBlockPriority}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Days of Week</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {daysOfWeek.map((day) => (
                        <Button
                          key={day}
                          variant={newBlockDays.includes(day) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleDay(day)}
                          type="button"
                        >
                          {day.slice(0, 3)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="block-description">Description (Optional)</Label>
                    <Textarea
                      id="block-description"
                      placeholder="Additional notes about this time block"
                      value={newBlockDescription}
                      onChange={(e) => setNewBlockDescription(e.target.value)}
                    />
                  </div>
                </div>

                <Button onClick={addTimeBlock} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Time Block
                </Button>
              </CardContent>
            </Card>

            {/* Learning Goals Input */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="w-5 h-5 mr-2 text-green-500" />
                  Learning Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3">
                  <div>
                    <Label htmlFor="goal-subject">Subject/Topic</Label>
                    <Input
                      id="goal-subject"
                      placeholder="e.g., Mathematics, Science, History"
                      value={newGoalSubject}
                      onChange={(e) => setNewGoalSubject(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="goal-hours">Hours per Week</Label>
                    <Input
                      id="goal-hours"
                      type="number"
                      min="1"
                      max="40"
                      placeholder="e.g., 5"
                      value={newGoalHours}
                      onChange={(e) => setNewGoalHours(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Type</Label>
                      <Select value={newGoalType} onValueChange={setNewGoalType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="study">Regular Study</SelectItem>
                          <SelectItem value="assignment">Assignment Work</SelectItem>
                          <SelectItem value="practice">Practice/Review</SelectItem>
                          <SelectItem value="exam-prep">Exam Preparation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Priority</Label>
                      <Select value={newGoalPriority} onValueChange={setNewGoalPriority}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="goal-deadline">Deadline (Optional)</Label>
                    <Input
                      id="goal-deadline"
                      type="date"
                      value={newGoalDeadline}
                      onChange={(e) => setNewGoalDeadline(e.target.value)}
                    />
                  </div>
                </div>

                <Button onClick={addScheduleGoal} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Learning Goal
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="review" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Time Blocks Review */}
            <Card>
              <CardHeader>
                <CardTitle>Time Blocks ({timeBlocks.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {timeBlocks.map((block) => {
                    const categoryInfo = getCategoryInfo(block.category);
                    const IconComponent = categoryInfo.icon;
                    return (
                      <div key={block.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <IconComponent className={`w-4 h-4 text-${categoryInfo.color}-500`} />
                            <span className="font-medium">{block.title}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeTimeBlock(block.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="text-sm text-slate-600 space-y-1">
                          <p>{block.startTime} - {block.endTime}</p>
                          <p>{block.days.join(", ")}</p>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className={`bg-${getPriorityColor(block.priority)}-50`}>
                              {block.priority} priority
                            </Badge>
                            <Badge variant="outline">
                              {block.type}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {timeBlocks.length === 0 && (
                    <p className="text-slate-500 text-center py-4">No time blocks added yet</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Learning Goals Review */}
            <Card>
              <CardHeader>
                <CardTitle>Learning Goals ({scheduleGoals.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {scheduleGoals.map((goal) => (
                    <div key={goal.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{goal.subject}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeGoal(goal.id)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="text-sm text-slate-600 space-y-1">
                        <p>{goal.hoursPerWeek} hours per week</p>
                        {goal.deadline && <p>Deadline: {goal.deadline}</p>}
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className={`bg-${getPriorityColor(goal.priority)}-50`}>
                            {goal.priority} priority
                          </Badge>
                          <Badge variant="outline">
                            {goal.type}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                  {scheduleGoals.length === 0 && (
                    <p className="text-slate-500 text-center py-4">No learning goals added yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          {isGenerating ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Brain className="w-12 h-12 text-purple-500 mx-auto mb-4 animate-pulse" />
                <h3 className="text-lg font-medium mb-2">AI is creating your schedule...</h3>
                <p className="text-slate-600 mb-4">Analyzing your time blocks and learning goals</p>
                <Progress value={66} className="w-64 mx-auto" />
              </CardContent>
            </Card>
          ) : generatedSchedule.length > 0 ? (
            <div className="space-y-6">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-6 h-6 text-green-500" />
                <h3 className="text-xl font-semibold">Your Personalized Schedule</h3>
              </div>
              
              <div className="grid gap-6">
                {generatedSchedule.map((day) => (
                  <Card key={day.day}>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                        {day.day}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {day.blocks.map((block, index) => {
                          const categoryInfo = getCategoryInfo(block.type);
                          const IconComponent = categoryInfo.icon;
                          return (
                            <div key={index} className="flex items-start space-x-3 p-3 bg-slate-50 rounded-lg">
                              <IconComponent className={`w-5 h-5 text-${categoryInfo.color}-500 mt-1`} />
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-medium">{block.activity}</span>
                                  <div className="flex items-center space-x-2 text-sm text-slate-600">
                                    <Clock className="w-3 h-3" />
                                    <span>{block.time}</span>
                                    <Badge variant="outline" className="text-xs">
                                      {block.duration}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="text-sm text-slate-600 mb-2">
                                  <span className={`inline-block w-2 h-2 rounded-full bg-${getPriorityColor(block.priority)}-400 mr-2`}></span>
                                  {block.priority} priority
                                </div>
                                <div className="space-y-1">
                                  {block.tips.map((tip, tipIndex) => (
                                    <div key={tipIndex} className="flex items-start text-sm text-slate-600">
                                      <Zap className="w-3 h-3 text-yellow-500 mr-1 mt-0.5 flex-shrink-0" />
                                      <span>{tip}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-600 mb-2">No Schedule Generated</h3>
                <p className="text-slate-500">Add your time blocks and goals, then generate your schedule.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}