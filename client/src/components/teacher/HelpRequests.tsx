import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  HelpCircle, 
  Calendar, 
  Clock, 
  User, 
  BookOpen, 
  CheckCircle, 
  XCircle, 
  MessageSquare,
  AlertTriangle,
  Loader2
} from "lucide-react";

interface HelpRequest {
  id: number;
  studentId: string;
  studentName: string;
  subject: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  urgency: string;
  status: 'pending' | 'approved' | 'declined' | 'rescheduled';
  createdAt: string;
  teacherNotes?: string;
  newDate?: string;
  newTime?: string;
}

interface HelpRequestsProps {
  teacherId: string;
}

export default function HelpRequests({ teacherId }: HelpRequestsProps) {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<HelpRequest | null>(null);
  const [showResponseDialog, setShowResponseDialog] = useState(false);
  const [responseType, setResponseType] = useState<'approve' | 'decline' | 'reschedule'>('approve');
  const [teacherNotes, setTeacherNotes] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchHelpRequests();
  }, [teacherId]);

  const fetchHelpRequests = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/help-requests/teacher/${teacherId}`);
      if (response.ok) {
        const data = await response.json();
        setRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching help requests:', error);
      toast({
        title: "Error",
        description: "Failed to fetch help requests",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = (request: HelpRequest, type: 'approve' | 'decline' | 'reschedule') => {
    setSelectedRequest(request);
    setResponseType(type);
    setTeacherNotes("");
    setNewDate("");
    setNewTime("");
    setShowResponseDialog(true);
  };

  const submitResponse = async () => {
    if (!selectedRequest) return;

    setSubmitting(true);
    try {
      const response = await fetch(`/api/help-requests/${selectedRequest.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: responseType,
          teacherNotes,
          newDate: responseType === 'reschedule' ? newDate : undefined,
          newTime: responseType === 'reschedule' ? newTime : undefined,
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: `Help request ${responseType}d successfully`,
        });
        setShowResponseDialog(false);
        fetchHelpRequests(); // Refresh the list
      } else {
        throw new Error('Failed to update help request');
      }
    } catch (error) {
      console.error('Error updating help request:', error);
      toast({
        title: "Error",
        description: "Failed to update help request",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'declined': return 'bg-red-100 text-red-800';
      case 'rescheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            Help Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="ml-2">Loading help requests...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5" />
            Help Requests ({requests.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <div className="text-center py-8">
              <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No help requests yet</p>
              <p className="text-sm text-gray-400">Students will appear here when they request help</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div key={request.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-gray-500" />
                      <div>
                        <h3 className="font-semibold">{request.studentName}</h3>
                        <p className="text-sm text-gray-600">Student ID: {request.studentId}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(request.status)}>
                        {request.status}
                      </Badge>
                      <Badge className={getUrgencyColor(request.urgency)}>
                        {request.urgency} priority
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-gray-500" />
                      <span className="text-sm"><strong>Subject:</strong> {request.subject}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-sm"><strong>Preferred Date:</strong> {request.preferredDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-sm"><strong>Preferred Time:</strong> {request.preferredTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-gray-500" />
                      <span className="text-sm"><strong>Created:</strong> {new Date(request.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {request.message && (
                    <div className="mb-3">
                      <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                        <strong>Message:</strong> {request.message}
                      </p>
                    </div>
                  )}

                  {request.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleResponse(request, 'approve')}
                        className="flex items-center gap-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleResponse(request, 'reschedule')}
                        className="flex items-center gap-1"
                      >
                        <Calendar className="w-4 h-4" />
                        Reschedule
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleResponse(request, 'decline')}
                        className="flex items-center gap-1"
                      >
                        <XCircle className="w-4 h-4" />
                        Decline
                      </Button>
                    </div>
                  )}

                  {request.teacherNotes && (
                    <div className="mt-3 p-3 bg-blue-50 rounded">
                      <p className="text-sm"><strong>Teacher Notes:</strong> {request.teacherNotes}</p>
                    </div>
                  )}

                  {request.newDate && request.newTime && (
                    <div className="mt-3 p-3 bg-green-50 rounded">
                      <p className="text-sm"><strong>Rescheduled to:</strong> {request.newDate} at {request.newTime}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Response Dialog */}
      <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {responseType === 'approve' && 'Approve Help Request'}
              {responseType === 'decline' && 'Decline Help Request'}
              {responseType === 'reschedule' && 'Reschedule Help Request'}
            </DialogTitle>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded">
                <p><strong>Student:</strong> {selectedRequest.studentName}</p>
                <p><strong>Subject:</strong> {selectedRequest.subject}</p>
                <p><strong>Original Request:</strong> {selectedRequest.preferredDate} at {selectedRequest.preferredTime}</p>
              </div>

              {responseType === 'reschedule' && (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="newDate">New Date</Label>
                    <Input
                      id="newDate"
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="newTime">New Time</Label>
                    <Input
                      id="newTime"
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="teacherNotes">Notes (Optional)</Label>
                <Textarea
                  id="teacherNotes"
                  value={teacherNotes}
                  onChange={(e) => setTeacherNotes(e.target.value)}
                  placeholder="Add any notes for the student..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowResponseDialog(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={submitResponse}
                  disabled={submitting || (responseType === 'reschedule' && (!newDate || !newTime))}
                  className="flex items-center gap-1"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {responseType === 'approve' && 'Approve'}
                  {responseType === 'decline' && 'Decline'}
                  {responseType === 'reschedule' && 'Reschedule'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}