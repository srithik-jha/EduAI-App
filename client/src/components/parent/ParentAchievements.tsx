import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { 
  Trophy, Star, Target, Clock, User, Share2, 
  CheckCircle, MessageCircle, Calendar
} from "lucide-react";

export default function ParentAchievements() {
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);
  const [sharingDialogOpen, setSharingDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleShareAchievement = (achievement: any) => {
    setSelectedAchievement(achievement);
    setSharingDialogOpen(true);
  };

  const handleShare = () => {
    if (selectedAchievement) {
      // Simulate sharing functionality
      toast({
        title: "Achievement Shared!",
        description: `Shared "${selectedAchievement.title}" with your network.`,
      });
      setSharingDialogOpen(false);
      setSelectedAchievement(null);
    }
  };

  const achievements = [
    {
      id: 1,
      title: "Math Master",
      description: "Completed 10 algebra problems correctly in a row",
      date: "Today",
      category: "Academic",
      points: 50,
      icon: "🏆",
      difficulty: "Medium"
    },
    {
      id: 2,
      title: "Consistent Learner",
      description: "Maintained daily study streak for 7 days",
      date: "Yesterday", 
      category: "Habit",
      points: 30,
      icon: "⭐",
      difficulty: "Easy"
    },
    {
      id: 3,
      title: "Science Explorer",
      description: "Completed advanced chemistry lab experiment",
      date: "2 days ago",
      category: "Academic", 
      points: 75,
      icon: "🔬",
      difficulty: "Hard"
    },
    {
      id: 4,
      title: "Team Player",
      description: "Helped 3 classmates with their assignments",
      date: "3 days ago",
      category: "Social",
      points: 40,
      icon: "🤝",
      difficulty: "Medium"
    },
    {
      id: 5,
      title: "Speed Reader",
      description: "Read 5 chapters in under 2 hours",
      date: "1 week ago",
      category: "Reading",
      points: 35,
      icon: "📚",
      difficulty: "Medium"
    }
  ];

  const teacherNotes = [
    {
      id: 1,
      teacher: "Ms. Johnson",
      subject: "Mathematics",
      note: "Alex shows excellent problem-solving skills in algebra. The recent improvement in quiz scores is remarkable. Keep encouraging this analytical thinking approach!",
      date: "Today",
      sentiment: "positive"
    },
    {
      id: 2,
      teacher: "Dr. Williams", 
      subject: "Science",
      note: "Great participation in lab discussions. Alex's hypothesis for the chemistry experiment was particularly insightful. Consider encouraging more science fair participation.",
      date: "Yesterday",
      sentiment: "positive"
    },
    {
      id: 3,
      teacher: "Mr. Smith",
      subject: "English Literature",
      note: "Alex's essay on Shakespeare showed deep understanding of themes. Writing style has improved significantly this semester. Recommend advanced literature track.",
      date: "2 days ago", 
      sentiment: "positive"
    },
    {
      id: 4,
      teacher: "Mrs. Davis",
      subject: "History",
      note: "Good progress on research skills. However, Alex could benefit from more detailed note-taking during lectures. Overall performance is satisfactory.",
      date: "3 days ago",
      sentiment: "neutral"
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return "green";
      case "Medium": return "yellow"; 
      case "Hard": return "red";
      default: return "blue";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Academic": return Trophy;
      case "Habit": return Target;
      case "Social": return User;
      case "Reading": return Star;
      default: return Trophy;
    }
  };

  const totalPoints = achievements.reduce((sum, achievement) => sum + achievement.points, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Achievements & Teacher Notes</h2>
        <p className="text-slate-600">Celebrate Alex's accomplishments and read feedback from teachers</p>
      </div>

      {/* Achievement Summary */}
      <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-yellow-800 mb-2">Achievement Summary</h3>
              <p className="text-yellow-700">Total points earned this month</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{totalPoints}</div>
              <p className="text-sm text-yellow-600">Points</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <Trophy className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-yellow-800">{achievements.length}</p>
              <p className="text-xs text-yellow-600">Total Badges</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <Star className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-yellow-800">3</p>
              <p className="text-xs text-yellow-600">This Week</p>
            </div>
            <div className="text-center p-3 bg-white/50 rounded-lg">
              <Target className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
              <p className="text-lg font-bold text-yellow-800">7</p>
              <p className="text-xs text-yellow-600">Day Streak</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Achievements */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Achievements</h3>
        <div className="grid gap-4">
          {achievements.map((achievement) => {
            const IconComponent = getCategoryIcon(achievement.category);
            const difficultyColor = getDifficultyColor(achievement.difficulty);
            
            return (
              <Card key={achievement.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-3xl">{achievement.icon}</div>
                      <div>
                        <h4 className="font-semibold text-slate-800">{achievement.title}</h4>
                        <p className="text-sm text-slate-600 mb-2">{achievement.description}</p>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            <IconComponent className="w-3 h-3 mr-1" />
                            {achievement.category}
                          </Badge>
                          <Badge variant="outline" className={`text-xs border-${difficultyColor}-300 text-${difficultyColor}-700`}>
                            {achievement.difficulty}
                          </Badge>
                          <span className="text-xs text-slate-500">{achievement.date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-yellow-600">+{achievement.points}</div>
                      <p className="text-xs text-slate-500">points</p>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="mt-2"
                        onClick={() => handleShareAchievement(achievement)}
                      >
                        <Share2 className="w-3 h-3 mr-1" />
                        Share
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Teacher Notes */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Teacher Notes</h3>
        <div className="space-y-4">
          {teacherNotes.map((note) => (
            <Card key={note.id} className={`border-l-4 ${
              note.sentiment === "positive" ? "border-l-green-500 bg-green-50" : 
              note.sentiment === "neutral" ? "border-l-yellow-500 bg-yellow-50" :
              "border-l-blue-500 bg-blue-50"
            }`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <User className={`w-4 h-4 ${
                      note.sentiment === "positive" ? "text-green-600" :
                      note.sentiment === "neutral" ? "text-yellow-600" :
                      "text-blue-600"
                    }`} />
                    <span className="font-medium text-slate-800">{note.teacher}</span>
                    <Badge variant="outline" className="text-xs">{note.subject}</Badge>
                  </div>
                  <span className="text-xs text-slate-500 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {note.date}
                  </span>
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">{note.note}</p>
                <div className="mt-3 flex space-x-2">
                  <Button size="sm" variant="outline">
                    Reply to Teacher
                  </Button>
                  <Button size="sm" variant="ghost">
                    View Full Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <Card className="bg-slate-50">
        <CardContent className="p-6">
          <h3 className="font-semibold text-slate-800 mb-3">Celebrate Success</h3>
          <div className="flex space-x-3">
            <Button 
              className="bg-yellow-500 hover:bg-yellow-600 text-white"
              onClick={() => handleShareAchievement(achievements[0])}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Achievement
            </Button>
            <Button variant="outline">
              View All Achievements
            </Button>
            <Button variant="outline">
              Set New Goals
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sharing Dialog */}
      <Dialog open={sharingDialogOpen} onOpenChange={setSharingDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Share Achievement</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input id="name" value={selectedAchievement?.title} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                Description
              </Label>
              <Input id="description" value={selectedAchievement?.description} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category" className="text-right">
                Category
              </Label>
              <Input id="category" value={selectedAchievement?.category} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="points" className="text-right">
                Points
              </Label>
              <Input id="points" value={selectedAchievement?.points.toString()} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right">
                Date
              </Label>
              <Input id="date" value={selectedAchievement?.date} className="col-span-3" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleShare}>
              Share
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}