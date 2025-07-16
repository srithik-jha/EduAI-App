import { useState } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";
import { Play, Video, Loader2, AlertCircle } from "lucide-react";

interface VideoGeneratorProps {
  topic: string;
  lessonId?: number | string;
  lessonContent?: string;
}

export default function VideoGenerator({ topic, lessonId, lessonContent }: VideoGeneratorProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setVideoUrl(null);
    setProgress(10);
    try {
      const res = await apiRequest(
        "POST",
        "/api/ai/generate-lesson-video",
        {
          topic,
          lessonId,
          content: lessonContent
        }
      );
      setProgress(80);
      const data = await res.json();
      if (data && data.videoUrl) {
        setVideoUrl(data.videoUrl);
        setProgress(100);
      } else {
        setError("No video was generated. Please try again later.");
        setProgress(0);
      }
    } catch (e: any) {
      setError(e.message || "Failed to generate video.");
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" className="flex items-center gap-2">
          <Video className="w-5 h-5" />
          Generate Video for this Lesson
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Generate Educational Video</DialogTitle>
          <DialogDescription>
            Create a custom video for <span className="font-semibold">{topic}</span>. This may take a minute.
          </DialogDescription>
        </DialogHeader>
        <div className="my-4">
          {loading && (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              <Progress value={progress} className="w-full my-2" />
              <span className="text-sm text-gray-600">Generating video...</span>
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 rounded p-2 my-2">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}
          {videoUrl && (
            <div className="flex flex-col items-center gap-2">
              <video controls className="w-full rounded shadow-lg max-h-64">
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline text-sm">Open in new tab</a>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleGenerate} disabled={loading} className="w-full flex items-center gap-2">
            <Play className="w-4 h-4" />
            {loading ? "Generating..." : "Generate Video"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 