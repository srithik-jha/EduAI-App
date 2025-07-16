import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface HelpRequest {
  id: number;
  studentId: number;
  subject: string;
  preferredTimes: string[];
  notes?: string;
  status: string;
  scheduledTime?: string;
  teacherId?: number;
  responseNotes?: string;
  createdAt: string;
}

export default function TeacherHelpRequests({ teacherId }: { teacherId: number }) {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<number | null>(null);
  const [scheduledTime, setScheduledTime] = useState("");
  const [responseNotes, setResponseNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line
  }, [teacherId]);

  const fetchRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/teacher/${teacherId}/help-requests`);
      const data = await res.json();
      if (res.ok && data.success) {
        setRequests(data.requests);
      } else {
        setError(data.error || "Failed to fetch help requests.");
      }
    } catch (err) {
      setError("Failed to fetch help requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id: number) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/teacher/${teacherId}/help-request/${id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "accept", scheduledTime, responseNotes }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchRequests();
        setActionId(null);
        setScheduledTime("");
        setResponseNotes("");
      } else {
        setError(data.error || "Failed to accept request.");
      }
    } catch (err) {
      setError("Failed to accept request.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecline = async (id: number) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/teacher/${teacherId}/help-request/${id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "decline", responseNotes }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchRequests();
        setActionId(null);
        setScheduledTime("");
        setResponseNotes("");
      } else {
        setError(data.error || "Failed to decline request.");
      }
    } catch (err) {
      setError("Failed to decline request.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Help Requests</h2>
      {loading ? (
        <div className="text-center py-8">Loading help requests...</div>
      ) : error ? (
        <div className="text-red-600 text-center py-8">{error}</div>
      ) : requests.length === 0 ? (
        <div className="text-center py-8 text-slate-500">No help requests at this time.</div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => (
            <Card key={req.id} className="border-l-4 border-l-purple-500">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Student #{req.studentId}</span>
                  <span className="text-xs text-slate-500">{new Date(req.createdAt).toLocaleString()}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-2">
                  <strong>Subject:</strong> {req.subject}
                </div>
                <div className="mb-2">
                  <strong>Preferred Times:</strong>
                  <ul className="list-disc ml-6">
                    {req.preferredTimes.map((t, i) => (
                      <li key={i}>{new Date(t).toLocaleString()}</li>
                    ))}
                  </ul>
                </div>
                {req.notes && <div className="mb-2"><strong>Notes:</strong> {req.notes}</div>}
                <div className="mb-2"><strong>Status:</strong> {req.status}</div>
                {req.status === "pending" && actionId !== req.id && (
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" onClick={() => setActionId(req.id)}>Respond</Button>
                  </div>
                )}
                {actionId === req.id && (
                  <div className="space-y-2 mt-4">
                    <div>
                      <label className="block font-medium mb-1">Scheduled Time</label>
                      <Input type="datetime-local" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Response Notes (optional)</label>
                      <Textarea value={responseNotes} onChange={e => setResponseNotes(e.target.value)} rows={2} />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleAccept(req.id)} disabled={actionLoading || !scheduledTime}>Accept & Schedule</Button>
                      <Button size="sm" variant="outline" onClick={() => handleDecline(req.id)} disabled={actionLoading}>Decline</Button>
                      <Button size="sm" variant="ghost" onClick={() => setActionId(null)} disabled={actionLoading}>Cancel</Button>
                    </div>
                  </div>
                )}
                {req.status === "scheduled" && req.scheduledTime && (
                  <div className="mt-2 text-green-700 font-semibold">Scheduled for {new Date(req.scheduledTime).toLocaleString()}</div>
                )}
                {req.status === "declined" && req.responseNotes && (
                  <div className="mt-2 text-red-700 font-semibold">Declined: {req.responseNotes}</div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
} 