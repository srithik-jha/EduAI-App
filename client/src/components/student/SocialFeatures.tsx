import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Users, 
  UserPlus, 
  Trophy, 
  Flame, 
  Star, 
  Share2,
  Crown,
  TrendingUp,
  Calendar,
  Target,
  MessageCircle,
  Heart,
  Zap,
  MessageSquare,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Send,
  Smile,
  Image,
  Video,
  FileText,
  Award
} from "lucide-react";
import { AgentWidget } from "@/components/AgenticAI/AgentWidget";

interface Friend {
  id: string;
  name: string;
  username: string;
  avatar: string;
  level: number;
  streak: number;
  weeklyXp: number;
  totalXp: number;
  status: 'online' | 'offline';
  lastActive: string;
  achievements: number;
  following: boolean;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  unlockedDate: string;
}

interface SocialPost {
  id: string;
  user: Friend;
  type: 'achievement' | 'streak' | 'level' | 'challenge';
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  liked: boolean;
  achievement?: Achievement;
}

export default function SocialFeatures() {
  const [friends, setFriends] = useState<Friend[]>([
    {
      id: "1",
      name: "Emma Wilson",
      username: "emma_learns",
      avatar: "/api/placeholder/40/40",
      level: 9,
      streak: 15,
      weeklyXp: 2450,
      totalXp: 12500,
      status: 'online',
      lastActive: 'now',
      achievements: 12,
      following: true
    },
    {
      id: "2",
      name: "Alex Chen",
      username: "alex_math",
      avatar: "/api/placeholder/40/40",
      level: 6,
      streak: 8,
      weeklyXp: 1800,
      totalXp: 8200,
      status: 'offline',
      lastActive: '2 hours ago',
      achievements: 8,
      following: true
    },
    {
      id: "3",
      name: "Sofia Rodriguez",
      username: "sofia_science",
      avatar: "/api/placeholder/40/40",
      level: 11,
      streak: 22,
      weeklyXp: 3200,
      totalXp: 18900,
      status: 'online',
      lastActive: 'now',
      achievements: 18,
      following: true
    },
    {
      id: "4",
      name: "James Parker",
      username: "james_learns",
      avatar: "/api/placeholder/40/40",
      level: 5,
      streak: 4,
      weeklyXp: 1200,
      totalXp: 5800,
      status: 'offline',
      lastActive: '1 day ago',
      achievements: 6,
      following: false
    }
  ]);

  const [socialPosts, setSocialPosts] = useState<SocialPost[]>([
    {
      id: "1",
      user: friends[0],
      type: 'achievement',
      content: "Just unlocked the Speed Demon achievement! 🚀",
      timestamp: "2 hours ago",
      likes: 8,
      comments: 3,
      liked: false,
      achievement: {
        id: "speed-demon",
        title: "Speed Demon",
        description: "Complete 5 lessons in under 30 minutes",
        icon: Zap,
        color: "green",
        unlockedDate: "2025-03-15"
      }
    },
    {
      id: "2",
      user: friends[2],
      type: 'streak',
      content: "22 days and counting! Who can beat my streak? 🔥",
      timestamp: "4 hours ago",
      likes: 12,
      comments: 5,
      liked: true
    },
    {
      id: "3",
      user: friends[1],
      type: 'level',
      content: "Level 6 reached! Mathematics is getting easier every day 📚",
      timestamp: "1 day ago",
      likes: 6,
      comments: 2,
      liked: false
    },
    {
      id: "4",
      user: friends[0],
      type: 'challenge',
      content: "Challenge: Complete 5 perfect lessons this week! Who's in? 🎯",
      timestamp: "2 days ago",
      likes: 15,
      comments: 8,
      liked: true
    }
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTab, setSelectedTab] = useState("friends");

  const currentUser = {
    level: 7,
    streak: 12,
    weeklyXp: 1800,
    totalXp: 8750,
    achievements: 10
  };

  const handleFollow = (friendId: string) => {
    setFriends(prev => 
      prev.map(friend => 
        friend.id === friendId 
          ? { ...friend, following: !friend.following }
          : friend
      )
    );
  };

  const handleLike = (postId: string) => {
    setSocialPosts(prev => 
      prev.map(post => 
        post.id === postId 
          ? { 
              ...post, 
              liked: !post.liked,
              likes: post.liked ? post.likes - 1 : post.likes + 1
            }
          : post
      )
    );
  };

  const getLeaderboard = () => {
    const allUsers = [
      { ...currentUser, name: "You", username: "you", id: "current" },
      ...friends.filter(f => f.following)
    ];
    
    return allUsers.sort((a, b) => b.weeklyXp - a.weeklyXp);
  };

  const renderFriends = () => (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Input
          placeholder="Search friends by username..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Button>
          <UserPlus className="w-4 h-4 mr-2" />
          Add Friend
        </Button>
      </div>

      <div className="grid gap-4">
        {friends
          .filter(friend => 
            friend.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            friend.username.toLowerCase().includes(searchTerm.toLowerCase())
          )
          .map((friend) => (
            <Card key={friend.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={friend.avatar} alt={friend.name} />
                        <AvatarFallback>{friend.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                        friend.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-slate-800">{friend.name}</h4>
                      <p className="text-sm text-slate-600">@{friend.username}</p>
                      <p className="text-xs text-slate-500">Last active: {friend.lastActive}</p>
                    </div>
                  </div>
                  
                  <div className="text-right space-y-2">
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center">
                        <Crown className="w-4 h-4 text-yellow-500 mr-1" />
                        <span>Lv.{friend.level}</span>
                      </div>
                      <div className="flex items-center">
                        <Flame className="w-4 h-4 text-orange-500 mr-1" />
                        <span>{friend.streak}</span>
                      </div>
                      <div className="flex items-center">
                        <Trophy className="w-4 h-4 text-purple-500 mr-1" />
                        <span>{friend.achievements}</span>
                      </div>
                    </div>
                    
                    <Button 
                      size="sm" 
                      variant={friend.following ? "outline" : "default"}
                      onClick={() => handleFollow(friend.id)}
                    >
                      {friend.following ? "Following" : "Follow"}
                    </Button>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>This week:</span>
                    <span className="font-semibold">{friend.weeklyXp} XP</span>
                  </div>
                  <Progress value={(friend.weeklyXp / 3500) * 100} className="h-2 mt-2" />
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );

  const renderLeaderboard = () => {
    const leaderboard = getLeaderboard();
    
    return (
      <div className="space-y-6">
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Trophy className="w-5 h-5 mr-2 text-yellow-500" />
              Weekly Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {leaderboard.map((user, index) => (
                <div 
                  key={user.id} 
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    user.id === 'current' ? 'bg-blue-100 border border-blue-200' : 'bg-white border border-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      index === 0 ? 'bg-yellow-500 text-white' :
                      index === 1 ? 'bg-gray-400 text-white' :
                      index === 2 ? 'bg-orange-600 text-white' :
                      'bg-slate-200 text-slate-600'
                    }`}>
                      #{index + 1}
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-slate-800">
                        {user.name}
                        {user.id === 'current' && <Badge className="ml-2 bg-blue-500">You</Badge>}
                      </h4>
                      <div className="flex items-center space-x-3 text-sm text-slate-600">
                        <div className="flex items-center">
                          <Crown className="w-3 h-3 text-yellow-500 mr-1" />
                          <span>Level {user.level}</span>
                        </div>
                        <div className="flex items-center">
                          <Flame className="w-3 h-3 text-orange-500 mr-1" />
                          <span>{user.streak} days</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-lg text-slate-800">{user.weeklyXp}</div>
                    <div className="text-sm text-slate-600">XP this week</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
              Your Stats vs Friends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-800">Weekly XP Comparison</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>You</span>
                    <span className="font-semibold">{currentUser.weeklyXp} XP</span>
                  </div>
                  <Progress value={(currentUser.weeklyXp / 3500) * 100} className="h-2" />
                  <div className="flex items-center justify-between text-sm">
                    <span>Average</span>
                    <span className="font-semibold">
                      {Math.round(friends.filter(f => f.following).reduce((sum, f) => sum + f.weeklyXp, 0) / friends.filter(f => f.following).length)} XP
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-800">Achievements Comparison</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>You</span>
                    <span className="font-semibold">{currentUser.achievements} achievements</span>
                  </div>
                  <Progress value={(currentUser.achievements / 20) * 100} className="h-2" />
                  <div className="flex items-center justify-between text-sm">
                    <span>Top Friend</span>
                    <span className="font-semibold">
                      {Math.max(...friends.filter(f => f.following).map(f => f.achievements))} achievements
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderFeed = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Share2 className="w-5 h-5 mr-2 text-blue-500" />
            Share an Achievement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-3">
            <Input placeholder="Share your progress with friends..." className="flex-1" />
            <Button>
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {socialPosts.map((post) => (
          <Card key={post.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={post.user.avatar} alt={post.user.name} />
                  <AvatarFallback>{post.user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-semibold text-slate-800">{post.user.name}</h4>
                    <span className="text-sm text-slate-500">@{post.user.username}</span>
                    <span className="text-sm text-slate-500">•</span>
                    <span className="text-sm text-slate-500">{post.timestamp}</span>
                  </div>
                  
                  <p className="text-slate-700 mb-3">{post.content}</p>
                  
                  {post.achievement && (
                    <div className={`p-3 rounded-lg bg-${post.achievement.color}-50 border border-${post.achievement.color}-200 mb-3`}>
                      <div className="flex items-center space-x-2">
                        <post.achievement.icon className={`w-5 h-5 text-${post.achievement.color}-500`} />
                        <div>
                          <h5 className="font-semibold text-slate-800">{post.achievement.title}</h5>
                          <p className="text-sm text-slate-600">{post.achievement.description}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-4">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => handleLike(post.id)}
                      className={post.liked ? 'text-red-500' : 'text-slate-500'}
                    >
                      <Heart className={`w-4 h-4 mr-1 ${post.liked ? 'fill-current' : ''}`} />
                      {post.likes}
                    </Button>
                    
                    <Button size="sm" variant="ghost" className="text-slate-500">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {post.comments}
                    </Button>
                    
                    <Button size="sm" variant="ghost" className="text-slate-500">
                      <Share2 className="w-4 h-4 mr-1" />
                      Share
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 relative">
      <Card className="edu-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Social Learning Hub
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-800">Social Learning</h2>
            <Badge variant="outline" className="flex items-center">
              <Users className="w-4 h-4 mr-1" />
              {friends.filter(f => f.following).length} Following
            </Badge>
          </div>

          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="friends">Friends</TabsTrigger>
              <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
              <TabsTrigger value="feed">Activity Feed</TabsTrigger>
            </TabsList>

            <TabsContent value="friends">{renderFriends()}</TabsContent>
            <TabsContent value="leaderboard">{renderLeaderboard()}</TabsContent>
            <TabsContent value="feed">{renderFeed()}</TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Social Agent Widget */}
      <AgentWidget 
        type="general"
        icon={<Users className="w-5 h-5 text-purple-500" />}
        label="Social Agent"
      />
    </div>
  );
}