import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { 
  GraduationCap, 
  Users, 
  Presentation, 
  Brain, 
  Gamepad2, 
  BarChart3, 
  Shield 
} from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const allPortals = [
    {
      id: "student",
      title: "Student Portal",
      icon: GraduationCap,
      color: "edu-blue",
      features: [
        "Personalized lesson recommendations",
        "Track progress with rewards and badges",
        "AI tutor for personalized help",
        "Educational games and interactive content"
      ],
      path: "/student"
    },
    {
      id: "teacher",
      title: "Teacher Portal", 
      icon: Presentation,
      color: "edu-green",
      features: [
        "Class overview with performance metrics",
        "One-click tools for creating content",
        "Early detection of learning obstacles",
        "AI-powered grading and feedback"
      ],
      path: "/teacher"
    },
    {
      id: "parent",
      title: "Parent Portal",
      icon: Users,
      color: "edu-purple", 
      features: [
        "View child's progress and achievements",
        "Alerts for areas of concern",
        "Access mental health resources",
        "Direct communication with teachers"
      ],
      path: "/parent"
    }
  ];

  // Filter portals based on login status
  const portals = user 
    ? allPortals.filter(portal => portal.id === user.role)
    : allPortals;

  const platformFeatures = [
    {
      icon: Brain,
      title: "AI-Powered",
      description: "Intelligent tutoring and adaptive learning paths",
      color: "edu-blue"
    },
    {
      icon: Gamepad2,
      title: "Gamified",
      description: "Engaging games and rewards system",
      color: "edu-green"
    },
    {
      icon: BarChart3,
      title: "Analytics",
      description: "Real-time progress tracking and insights",
      color: "edu-orange"
    },
    {
      icon: Shield,
      title: "Accessible",
      description: "Designed for all learning abilities",
      color: "edu-purple"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="edu-gradient-blue text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="fade-in">
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                AI-Powered Learning for Everyone
              </h1>
              <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                A comprehensive educational platform that adapts to unique learning needs, 
                identifies challenges, and provides targeted support for students, teachers, and parents.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  className="bg-white text-edu-blue border-2 border-edu-blue hover:bg-edu-blue hover:text-white font-semibold px-8 py-3 transition-colors"
                  onClick={() => setLocation("/student")}
                >
                  Student Portal
                </Button>
                <Button 
                  size="lg" 
                  className="bg-white text-edu-green border-2 border-edu-green hover:bg-edu-green hover:text-white font-semibold px-8 py-3 transition-colors"
                  onClick={() => setLocation("/teacher")}
                >
                  Teacher Portal
                </Button>
                <Button 
                  size="lg" 
                  className="bg-white text-edu-purple border-2 border-edu-purple hover:bg-edu-purple hover:text-white font-semibold px-8 py-3 transition-colors"
                  onClick={() => setLocation("/parent")}
                >
                  Parent Portal
                </Button>
              </div>
            </div>
            <div className="relative bounce-gentle">
              <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 text-center">
                <Brain className="w-20 h-20 text-blue-200 mx-auto mb-4" />
                <div className="grid grid-cols-3 gap-4 mt-8">
                  <div className="bg-white/20 rounded-lg p-4">
                    <GraduationCap className="w-8 h-8 text-blue-200 mx-auto" />
                  </div>
                  <div className="bg-white/20 rounded-lg p-4">
                    <Presentation className="w-8 h-8 text-green-200 mx-auto" />
                  </div>
                  <div className="bg-white/20 rounded-lg p-4">
                    <Users className="w-8 h-8 text-purple-200 mx-auto" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Portal Selection */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-800 mb-4">
            {user ? `Welcome back, ${user.firstName || user.username}!` : 'Choose Your Portal'}
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            {user 
              ? `Access your ${user.role} portal with personalized features designed for you`
              : 'Access personalized features designed specifically for your role in the educational journey'
            }
          </p>
        </div>
        
        <div className={`grid gap-8 ${user ? 'md:grid-cols-1 max-w-md mx-auto' : 'md:grid-cols-3'}`}>
          {portals.map((portal) => {
            const IconComponent = portal.icon;
            return (
              <Card key={portal.id} className="edu-card edu-card-hover p-8 border-slate-200">
                <CardContent className="p-0">
                  <div className="text-center mb-6">
                    <div className={`bg-${portal.color}/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4`}>
                      <IconComponent className={`w-8 h-8 text-${portal.color}`} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-2">{portal.title}</h3>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {portal.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-slate-600">
                        <div className={`w-2 h-2 bg-${portal.color} rounded-full mr-3 flex-shrink-0`} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className={`w-full bg-white text-${portal.color} border-2 border-${portal.color} hover:bg-${portal.color} hover:text-white py-3 font-semibold transition-colors`}
                    onClick={() => setLocation(user ? portal.path : "/auth")}
                  >
                    {user ? `Enter ${portal.title}` : `Login to ${portal.title}`}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-4">Platform Features</h2>
            <p className="text-xl text-slate-600">Comprehensive tools for modern education</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {platformFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className={`bg-${feature.color}/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <IconComponent className={`w-8 h-8 text-${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">{feature.title}</h3>
                  <p className="text-slate-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
