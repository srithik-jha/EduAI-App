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
import Navigation from "@/components/Navigation";
import AccessibilityControls from "@/components/AccessibilityControls";
import { useAccessibility } from "@/hooks/useAccessibility";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/student" component={StudentPortal} />
      <Route path="/teacher" component={TeacherPortal} />
      <Route path="/parent" component={ParentPortal} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { isAccessibilityMode } = useAccessibility();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className={`min-h-screen ${isAccessibilityMode ? 'accessibility-mode' : ''}`}>
          <AccessibilityControls />
          <Navigation />
          <Router />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
