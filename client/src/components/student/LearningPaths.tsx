import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { type LearningPath } from "@shared/schema";
import TailoredProblemGenerator from "./TailoredProblemGenerator";
import { BookOpen, Play } from "lucide-react";

interface LearningPathsProps {
  paths: LearningPath[];
}

export default function LearningPaths({ paths }: LearningPathsProps) {
  const [activeGenerator, setActiveGenerator] = useState<{topic: string, subject: string} | null>(null);

  const handleStartNow = (path: LearningPath) => {
    setActiveGenerator({
      topic: path.title,
      subject: path.subject
    });
  };

  return (
    <>
    <Card className="edu-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center">
          <BookOpen className="w-5 h-5 mr-2" />
          Active Learning Paths
        </CardTitle>
        <Button variant="ghost" className="text-edu-blue hover:underline">
          View All
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {paths.length > 0 ? paths.map((path) => (
            <div 
              key={path.id} 
              className={`${
                path.subject === "Mathematics" 
                  ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100" 
                  : "bg-gradient-to-r from-green-50 to-emerald-50 border-green-100"
              } rounded-lg p-4 border`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-slate-800">{path.title}</h3>
                <Badge className={`${
                  path.subject === "Mathematics" 
                    ? "bg-edu-blue text-white" 
                    : "bg-edu-green text-white"
                }`}>
                  {path.progress}% Complete
                </Badge>
              </div>
              <p className="text-sm text-slate-600 mb-3">{path.description}</p>
              <Progress 
                value={path.progress || 0} 
                className="h-2 mb-3"
              />
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-500">
                  {path.totalLessons - Math.floor(((path.progress || 0) / 100) * path.totalLessons)} lessons remaining
                </span>
                <Button 
                  size="sm" 
                  onClick={() => handleStartNow(path)}
                  className="flex items-center gap-1"
                >
                  <Play className="w-3 h-3" />
                  Start Now
                </Button>
              </div>
            </div>
          )) : (
            <>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-slate-800">Algebra Fundamentals</h3>
                  <Badge className="bg-edu-blue text-white">75% Complete</Badge>
                </div>
                <p className="text-sm text-slate-600 mb-3">Master linear equations and graphing</p>
                <Progress value={75} className="h-2" />
              </div>
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-slate-800">Cell Biology</h3>
                  <Badge className="bg-edu-green text-white">40% Complete</Badge>
                </div>
                <p className="text-sm text-slate-600 mb-3">Explore cellular structures and functions</p>
                <Progress value={40} className="h-2" />
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>

    {activeGenerator && (
      <TailoredProblemGenerator
        isOpen={true}
        onClose={() => setActiveGenerator(null)}
        topic={activeGenerator.topic}
        subject={activeGenerator.subject}
      />
    )}
    </>
  );
}
