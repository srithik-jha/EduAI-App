import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, User } from "lucide-react";

interface HelpRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: number;
}

export default function HelpRequestModal({ isOpen, onClose, studentId }: HelpRequestModalProps) {
  const [subject, setSubject] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [preferredTimes, setPreferredTimes] = useState<string[]>([""]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);

  // Fetch teachers when modal opens
  useEffect(() => {
    if (isOpen && studentId) {
      fetchTeachers();
    }
  }, [isOpen, studentId]);

  const fetchTeachers = async () => {
    setLoadingTeachers(true);
    try {
      const response = await fetch(`/api/student/${studentId}/teachers`);
      if (response.ok) {
        const data = await response.json();
        setTeachers(data.teachers || []);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoadingTeachers(false);
    }
  };

  const handleTimeChange = (index: number, value: string) => {
    setPreferredTimes(times => times.map((t, i) => (i === index ? value : t)));
  };

  const addTimeField = () => setPreferredTimes(times => [...times, ""]);
  const removeTimeField = (index: number) => setPreferredTimes(times => times.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      if (!selectedTeacher) {
        setError("Please select a teacher");
        return;
      }
      
      // Get the first preferred time for now (can be enhanced later)
      const preferredTime = preferredTimes.filter(Boolean)[0];
      if (!preferredTime) {
        setError("Please select at least one preferred time");
        return;
      }
      
      const [preferredDate, preferredTimeOnly] = preferredTime.split('T');
      
      const res = await fetch(`/api/help-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          studentId: studentId.toString(),
          teacherId: selectedTeacher,
          subject, 
          preferredDate,
          preferredTime: preferredTimeOnly,
          message: notes,
          urgency: "medium"
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
      } else {
        setError(data.error || "Failed to submit help request.");
      }
    } catch (err) {
      setError("Failed to submit help request.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSubject("");
    setSelectedTeacher("");
    setPreferredTimes([""]);
    setNotes("");
    setSuccess(false);
    setError("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request 1:1 Learning Help</DialogTitle>
        </DialogHeader>
        {success ? (
          <div className="text-center py-8">
            <p className="text-green-600 font-semibold mb-2">Your help request has been submitted!</p>
            <Button onClick={handleClose} className="mt-4">Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-medium mb-1">Subject *</label>
              <Input value={subject} onChange={e => setSubject(e.target.value)} required placeholder="e.g. Math, Science, Essay Help" />
            </div>
            <div>
              <label className="block font-medium mb-1">Teacher *</label>
              <Select value={selectedTeacher} onValueChange={setSelectedTeacher} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select a teacher" />
                </SelectTrigger>
                <SelectContent>
                  {loadingTeachers ? (
                    <SelectItem value="" disabled>Loading teachers...</SelectItem>
                  ) : teachers.length > 0 ? (
                    teachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id.toString()}>
                        {teacher.name} ({teacher.email})
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="" disabled>No teachers available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block font-medium mb-1">Preferred Time(s) *</label>
              <div className="space-y-2">
                {preferredTimes.map((time, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <Input
                      type="datetime-local"
                      value={time}
                      onChange={e => handleTimeChange(idx, e.target.value)}
                      required={idx === 0}
                      className="flex-1"
                    />
                    {preferredTimes.length > 1 && (
                      <Button type="button" size="sm" variant="outline" onClick={() => removeTimeField(idx)}>
                        Remove
                      </Button>
                    )}
                  </div>
                ))}
                <Button type="button" size="sm" variant="ghost" onClick={addTimeField}>
                  + Add Another Time
                </Button>
              </div>
            </div>
            <div>
              <label className="block font-medium mb-1">Notes (optional)</label>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Describe what you need help with or any special considerations..." rows={3} />
            </div>
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>Cancel</Button>
              <Button type="submit" disabled={loading || !subject || preferredTimes.filter(Boolean).length === 0}>
                {loading ? "Submitting..." : "Submit Request"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
} 