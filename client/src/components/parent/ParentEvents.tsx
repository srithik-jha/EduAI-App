import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, Bell, Plus } from "lucide-react";

export default function ParentEvents() {
  const upcomingEvents = [
    {
      id: 1,
      title: "Parent-Teacher Conference",
      date: "June 25, 2025",
      time: "3:00 PM - 4:00 PM",
      location: "Room 204, Main Building",
      type: "Meeting",
      description: "Quarterly progress review with Ms. Johnson",
      attendees: ["Ms. Johnson", "You", "Alex"],
      status: "confirmed",
      reminder: "1 day before"
    },
    {
      id: 2,
      title: "Science Fair",
      date: "June 30, 2025", 
      time: "10:00 AM - 3:00 PM",
      location: "School Gymnasium",
      type: "School Event",
      description: "Annual science fair presentation - Alex presenting chemistry project",
      attendees: ["All students", "Parents", "Teachers"],
      status: "attending",
      reminder: "2 hours before"
    },
    {
      id: 3,
      title: "Math Competition",
      date: "July 5, 2025",
      time: "9:00 AM - 12:00 PM", 
      location: "Central High School",
      type: "Competition",
      description: "Regional mathematics competition - Alex qualified for Team A",
      attendees: ["Math team", "Coach", "Parents"],
      status: "pending",
      reminder: "1 week before"
    },
    {
      id: 4,
      title: "Summer Concert",
      date: "July 10, 2025",
      time: "7:00 PM - 9:00 PM",
      location: "School Auditorium", 
      type: "Performance",
      description: "End of year music concert - Alex performing with school band",
      attendees: ["All families welcome"],
      status: "attending",
      reminder: "3 hours before"
    }
  ];

  const pastEvents = [
    {
      id: 5,
      title: "Spring Sports Day",
      date: "June 15, 2025",
      type: "School Event",
      outcome: "Alex won 2nd place in 100m sprint",
      photos: 12
    },
    {
      id: 6,
      title: "Art Exhibition Opening",
      date: "June 10, 2025", 
      type: "Exhibition",
      outcome: "Alex's painting was featured in main display",
      photos: 8
    }
  ];

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case "Meeting": return "blue";
      case "School Event": return "green";
      case "Competition": return "purple";
      case "Performance": return "orange";
      case "Exhibition": return "pink";
      default: return "gray";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "green";
      case "attending": return "blue";
      case "pending": return "yellow";
      case "cancelled": return "red";
      default: return "gray";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Events & Calendar</h2>
        <p className="text-slate-600">Keep track of school events, meetings, and important dates</p>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Quick Actions</h3>
          </div>
          <div className="flex space-x-3">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add to Calendar
            </Button>
            <Button variant="outline">
              <Calendar className="w-4 h-4 mr-2" />
              View Full Calendar
            </Button>
            <Button variant="outline">
              <Bell className="w-4 h-4 mr-2" />
              Notification Settings
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Events */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Events</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {upcomingEvents.map((event) => {
            const typeColor = getEventTypeColor(event.type);
            const statusColor = getStatusColor(event.status);
            
            return (
              <div key={event.id} className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="font-semibold text-slate-800">{event.title}</h4>
                      <Badge variant="outline" className={`text-${typeColor}-700 border-${typeColor}-300`}>
                        {event.type}
                      </Badge>
                      <Badge variant={statusColor === "green" ? "default" : "outline"} className="text-xs">
                        {event.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{event.description}</p>
                    
                    <div className="grid md:grid-cols-3 gap-2 text-sm text-slate-600">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1 mt-2 text-sm text-slate-600">
                      <Users className="w-4 h-4" />
                      <span>{Array.isArray(event.attendees) ? event.attendees.join(", ") : event.attendees}</span>
                    </div>
                    
                    <div className="flex items-center space-x-1 mt-1 text-xs text-slate-500">
                      <Bell className="w-3 h-3" />
                      <span>Reminder: {event.reminder}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2 pt-3 border-t border-slate-100">
                  <Button size="sm" variant="outline">
                    Add to Calendar
                  </Button>
                  <Button size="sm" variant="outline">
                    Get Directions
                  </Button>
                  {event.status === "pending" && (
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                      Confirm Attendance
                    </Button>
                  )}
                  <Button size="sm" variant="ghost">
                    View Details
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Past Events */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Past Events</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {pastEvents.map((event) => {
            const typeColor = getEventTypeColor(event.type);
            
            return (
              <div key={event.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-slate-800">{event.title}</h4>
                    <Badge variant="outline" className={`text-${typeColor}-700 border-${typeColor}-300`}>
                      {event.type}
                    </Badge>
                  </div>
                  <span className="text-sm text-slate-500">{event.date}</span>
                </div>
                <p className="text-sm text-slate-600 mb-3">{event.outcome}</p>
                <div className="flex items-center space-x-3">
                  <Button size="sm" variant="outline">
                    View Photos ({event.photos})
                  </Button>
                  <Button size="sm" variant="ghost">
                    View Summary
                  </Button>
                </div>
              </div>
            );
          })}
          
          <div className="text-center py-4">
            <Button variant="outline">
              View All Past Events
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Integration */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-800">Calendar Integration</h3>
              <p className="text-sm text-blue-600">Sync events with your personal calendar</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" size="sm" className="border-blue-300 text-blue-700 hover:bg-blue-100">
              Connect Google Calendar
            </Button>
            <Button variant="outline" size="sm" className="border-blue-300 text-blue-700 hover:bg-blue-100">
              Connect Outlook
            </Button>
            <Button variant="outline" size="sm" className="border-blue-300 text-blue-700 hover:bg-blue-100">
              Export to iCal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}