import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import StudentPortal from "@/pages/StudentPortal";
import TeacherPortal from "@/pages/TeacherPortal";
import ParentPortal from "@/pages/ParentPortal";
import Auth from "@/pages/Auth";
import Navigation from "@/components/Navigation";
import AccessibilityControls from "@/components/AccessibilityControls";
import { useAccessibility } from "@/hooks/useAccessibility";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import ClassEnrollment from "@/components/student/ClassEnrollment";
import { useLocation } from "wouter";

function Router() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  // Helper to extract ?code=... from /join
  function getJoinCode() {
    if (location.startsWith("/join")) {
      const params = new URLSearchParams(location.split("?")[1]);
      return params.get("code") || "";
    }
    return "";
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/auth" component={Auth} />
        <Route path="/student" component={Auth} />
        <Route path="/teacher" component={Auth} />
        <Route path="/parent" component={Auth} />
        <Route path="/join" component={() => <ClassEnrollment initialCode={getJoinCode()} />} />
        <Route component={Home} />
      </Switch>
    );
  }

  // Role-based portal restrictions
  const getRoleBasedComponent = (allowedRole: string, Component: React.ComponentType) => {
    return () => {
      if (user.role !== allowedRole) {
        // Redirect to their correct portal
        const correctPath = user.role === 'student' ? '/student' : 
                           user.role === 'teacher' ? '/teacher' : '/parent';
        window.location.href = correctPath;
        return null;
      }
      return <Component />;
    };
  };

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/student" component={getRoleBasedComponent('student', StudentPortal)} />
      <Route path="/teacher" component={getRoleBasedComponent('teacher', TeacherPortal)} />
      <Route path="/parent" component={getRoleBasedComponent('parent', ParentPortal)} />
      <Route path="/join" component={() => <ClassEnrollment initialCode={getJoinCode()} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { isAccessibilityMode } = useAccessibility();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <div className={`min-h-screen ${isAccessibilityMode ? 'accessibility-mode' : ''}`}>
            <AccessibilityControls />
            <Navigation />
            <Router />
            <Toaster />
          </div>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
