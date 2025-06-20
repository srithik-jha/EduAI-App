import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Brain, BookOpen, Users, Heart, LogIn, LogOut } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";

export default function Home() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  const handleAuthSuccess = (userData: any) => {
    setUser(userData);
  };

  // If user is logged in, redirect to their portal
  useEffect(() => {
    if (user) {
      switch (user.role) {
        case "student":
          window.location.href = "/student";
          break;
        case "teacher":
          window.location.href = "/teacher";
          break;
        case "parent":
          window.location.href = "/parent";
          break;
      }
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-edu-blue via-edu-purple to-edu-green flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
        <div className="mb-8">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-edu-blue to-edu-purple rounded-full flex items-center justify-center">
            <Brain className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">EduAI Platform</h1>
          <p className="text-slate-600">
            {user 
              ? `Welcome back, ${user.firstName}!` 
              : "Sign in to access your personalized learning experience"
            }
          </p>
        </div>

        {!user ? (
          <div className="space-y-4">
            <Button 
              onClick={() => setShowAuthModal(true)}
              className="w-full bg-edu-blue hover:bg-edu-blue/90"
            >
              <LogIn className="w-4 h-4 mr-2" />
              Sign In / Sign Up
            </Button>

            <div className="grid gap-3 mt-6">
              <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                <BookOpen className="w-8 h-8 text-edu-blue" />
                <div className="text-left">
                  <h3 className="font-medium text-slate-800">Student Portal</h3>
                  <p className="text-xs text-slate-600">AI tutor, learning paths & games</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                <Users className="w-8 h-8 text-edu-green" />
                <div className="text-left">
                  <h3 className="font-medium text-slate-800">Teacher Portal</h3>
                  <p className="text-xs text-slate-600">AI content creation & class management</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                <Heart className="w-8 h-8 text-edu-purple" />
                <div className="text-left">
                  <h3 className="font-medium text-slate-800">Parent Portal</h3>
                  <p className="text-xs text-slate-600">Progress monitoring & communication</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600">Logged in as</p>
              <p className="font-semibold text-slate-800">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-sm text-slate-500 capitalize">{user.role}</p>
            </div>
            
            <Button 
              onClick={handleSignOut}
              variant="outline"
              className="w-full"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            Empowering education through AI technology
          </p>
        </div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}