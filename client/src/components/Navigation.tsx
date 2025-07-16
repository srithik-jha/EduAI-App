import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { GraduationCap, Shield, LogOut, User, Bell } from "lucide-react";
import { useAccessibility } from "@/hooks/useAccessibility";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationSettings } from "@/components/ui/notification-settings";

export default function Navigation() {
  const [location] = useLocation();
  const [notificationSettingsOpen, setNotificationSettingsOpen] = useState(false);
  const { toggleAccessibilityControls } = useAccessibility();
  const { user, logout } = useAuth();
  
  const navItems = [
    { path: "/", label: "Home" },
    { path: "/student", label: "Student Portal" },
    { path: "/teacher", label: "Teacher Portal" },
    { path: "/parent", label: "Parent Portal" },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <GraduationCap className="w-8 h-8 text-edu-blue mr-3" />
              <span className="text-xl font-bold text-slate-800">EduAI</span>
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                {navItems.map((item) => (
                  <Link 
                    key={item.path}
                    href={item.path}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      location === item.path 
                        ? "text-edu-blue font-semibold" 
                        : "text-slate-600 hover:text-edu-blue"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setNotificationSettingsOpen(true)}
              className="text-slate-600 hover:text-edu-blue"
              title="Notification Settings"
            >
              <Bell className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleAccessibilityControls}
              className="text-slate-600 hover:text-edu-blue"
              title="Accessibility Options"
            >
              <Shield className="w-5 h-5" />
            </Button>
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-slate-600" />
                  <span className="text-sm font-medium text-slate-700">
                    {user.firstName} {user.lastName}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logout()}
                  className="text-slate-600 hover:text-red-600"
                >
                  <LogOut className="w-4 h-4 mr-1" />
                  Logout
                </Button>
              </div>
            ) : (
              <Link href="/auth">
                <Button className="bg-edu-blue hover:bg-edu-blue/90 text-white">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
      
      <NotificationSettings 
        isOpen={notificationSettingsOpen} 
        onClose={() => setNotificationSettingsOpen(false)} 
      />
    </nav>
  );
}
