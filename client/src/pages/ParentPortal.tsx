import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AcademicProgress from "@/components/parent/AcademicProgress";
import RecentActivities from "@/components/parent/RecentActivities";
import WellnessOverview from "@/components/parent/WellnessOverview";
import { 
  AlertTriangle, 
  TrendingUp, 
  Trophy, 
  Mail, 
  Calendar, 
  Phone,
  Book,
  Brain,
  Users
} from "lucide-react";

export default function ParentPortal() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["/api/parent/3/dashboard"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-edu-purple mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const alerts = dashboard?.alerts || [
    { type: "assignment", message: "Math homework due tomorrow - not started", severity: "high" },
    { type: "performance", message: "Science grade improved by 12% this week", severity: "positive" },
    { type: "achievement", message: 'Earned "Math Master" badge today!', severity: "positive" }
  ];

  const upcomingEvents = [
    { title: "Parent-Teacher Conference", subtitle: "Ms. Johnson - Math", time: "Tomorrow, 3:00 PM", color: "blue" },
    { title: "Science Fair", subtitle: "School Auditorium", time: "Friday, 6:00 PM", color: "green" },
    { title: "Progress Report", subtitle: "Mid-term grades available", time: "Next Monday", color: "orange" }
  ];

  const resources = [
    { icon: Book, title: "Study Tips Guide", subtitle: "Help your child succeed", color: "edu-blue" },
    { icon: Brain, title: "Mental Health Resources", subtitle: "Supporting teen wellness", color: "edu-green" },
    { icon: Users, title: "Parent Community", subtitle: "Connect with other parents", color: "edu-purple" }
  ];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "assignment": return AlertTriangle;
      case "performance": return TrendingUp;
      case "achievement": return Trophy;
      default: return AlertTriangle;
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case "high": return "red";
      case "positive": return "green";
      case "warning": return "yellow";
      default: return "blue";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Parent Header */}
        <div className="edu-gradient-purple rounded-2xl text-white p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Hello, Sarah! 👪</h1>
              <p className="text-purple-100">Track Alex's progress and stay connected</p>
            </div>
            <div className="text-center">
              <div className="bg-white/20 rounded-full w-16 h-16 flex items-center justify-center mb-2">
                <Users className="w-8 h-8" />
              </div>
              <p className="text-sm text-purple-100">Alex Thompson</p>
              <p className="text-xs text-purple-200">Grade 9</p>
            </div>
          </div>
        </div>

        {/* Alert Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {alerts.map((alert, index) => {
            const IconComponent = getAlertIcon(alert.type);
            const color = getAlertColor(alert.severity);
            
            return (
              <Card key={index} className={`bg-${color}-50 border-${color}-200 p-6`}>
                <CardContent className="p-0">
                  <div className="flex items-center mb-3">
                    <IconComponent className={`w-6 h-6 text-${color}-500 mr-3`} />
                    <h3 className={`font-semibold text-${color}-800`}>
                      {alert.type === "assignment" && "Assignment Alert"}
                      {alert.type === "performance" && "Performance Note"}
                      {alert.type === "achievement" && "Achievement"}
                    </h3>
                  </div>
                  <p className={`text-sm text-${color}-700 mb-3`}>{alert.message}</p>
                  <Button 
                    size="sm" 
                    className={`bg-${color}-500 hover:bg-${color}-600 text-white`}
                  >
                    {alert.severity === "high" ? "Send Reminder" : 
                     alert.severity === "positive" ? "View Details" : "Take Action"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <AcademicProgress dashboard={dashboard} />
            <RecentActivities activities={dashboard?.recentActivities || []} />
            <WellnessOverview wellness={dashboard?.wellness} />
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Communication */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">Communication</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  <Button className="w-full bg-edu-blue hover:bg-edu-blue/90 text-white py-3 flex items-center justify-center">
                    <Mail className="w-4 h-4 mr-2" />
                    Message Teachers
                  </Button>
                  <Button className="w-full bg-edu-green hover:bg-edu-green/90 text-white py-3 flex items-center justify-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule Meeting
                  </Button>
                  <Button className="w-full bg-edu-purple hover:bg-edu-purple/90 text-white py-3 flex items-center justify-center">
                    <Phone className="w-4 h-4 mr-2" />
                    Request Call
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Events */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">Upcoming Events</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  {upcomingEvents.map((event, index) => (
                    <div key={index} className={`p-3 bg-${event.color}-50 rounded-lg border border-${event.color}-100`}>
                      <p className="font-semibold text-slate-800">{event.title}</p>
                      <p className="text-sm text-slate-600">{event.subtitle}</p>
                      <p className={`text-xs text-${event.color}-600 font-medium`}>{event.time}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Resources */}
            <Card className="edu-card p-6">
              <CardHeader className="p-0 mb-4">
                <CardTitle className="text-lg">Parent Resources</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-3">
                  {resources.map((resource, index) => {
                    const IconComponent = resource.icon;
                    return (
                      <a 
                        key={index} 
                        href="#" 
                        className="block p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        <div className="flex items-center">
                          <IconComponent className={`w-5 h-5 text-${resource.color} mr-3`} />
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">{resource.title}</p>
                            <p className="text-xs text-slate-600">{resource.subtitle}</p>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
