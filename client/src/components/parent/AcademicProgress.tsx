import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, TrendingDown, Minus, BarChart3 } from "lucide-react";

interface SubjectProgress {
  math: { grade: string; progress: number; trend?: "up" | "down" | "stable" };
  science: { grade: string; progress: number; trend?: "up" | "down" | "stable" };
  english: { grade: string; progress: number; trend?: "up" | "down" | "stable" };
  history: { grade: string; progress: number; trend?: "up" | "down" | "stable" };
}

interface AcademicProgressProps {
  dashboard: {
    subjectProgress?: SubjectProgress;
  } | null;
}

export default function AcademicProgress({ dashboard }: AcademicProgressProps) {
  const defaultProgress: SubjectProgress = {
    math: { grade: "B+", progress: 78, trend: "up" },
    science: { grade: "A-", progress: 89, trend: "up" },
    english: { grade: "B", progress: 72, trend: "stable" },
    history: { grade: "A", progress: 92, trend: "up" }
  };

  const subjectProgress = dashboard?.subjectProgress || defaultProgress;

  const subjects = [
    { key: "math", name: "Mathematics", color: "blue" },
    { key: "science", name: "Science", color: "green" },
    { key: "english", name: "English", color: "orange" },
    { key: "history", name: "History", color: "purple" }
  ] as const;

  const getGradeColor = (grade: string) => {
    if (grade.startsWith("A")) return "green";
    if (grade.startsWith("B")) return "blue";
    if (grade.startsWith("C")) return "yellow";
    return "red";
  };

  const getTrendIcon = (trend: string = "stable") => {
    switch (trend) {
      case "up": return TrendingUp;
      case "down": return TrendingDown;
      default: return Minus;
    }
  };

  const getTrendColor = (trend: string = "stable") => {
    switch (trend) {
      case "up": return "text-green-600";
      case "down": return "text-red-600";
      default: return "text-slate-600";
    }
  };

  return (
    <Card className="edu-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center">
          <BarChart3 className="w-5 h-5 mr-2" />
          Academic Progress
        </CardTitle>
        <Select defaultValue="quarter">
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="quarter">This Quarter</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {/* Subject Cards */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {subjects.map((subject) => {
            const data = subjectProgress[subject.key];
            const gradeColor = getGradeColor(data.grade);
            const TrendIcon = getTrendIcon(data.trend);
            const trendColorClass = getTrendColor(data.trend);
            
            return (
              <div 
                key={subject.key}
                className={`bg-${subject.color}-50 rounded-lg p-4 border border-${subject.color}-100 transition-all hover:shadow-sm`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-slate-800">{subject.name}</h3>
                  <div className="flex items-center gap-2">
                    <Badge className={`bg-${gradeColor}-500 text-white px-2 py-1 text-sm`}>
                      {data.grade}
                    </Badge>
                    <TrendIcon className={`w-4 h-4 ${trendColorClass}`} />
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-600">Progress</span>
                  <span className={`text-${subject.color}-600 font-medium`}>{data.progress}%</span>
                </div>
                <div className="bg-white rounded-full h-2">
                  <div 
                    className={`bg-${subject.color}-500 h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${data.progress}%` }}
                  />
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  {data.trend === "up" && "Improving performance"}
                  {data.trend === "down" && "Needs attention"}
                  {data.trend === "stable" && "Consistent performance"}
                </div>
              </div>
            );
          })}
        </div>

        {/* Overall Performance Summary */}
        <div className="bg-slate-50 rounded-lg p-4 mb-6">
          <h4 className="font-semibold text-slate-800 mb-3">Overall Performance Summary</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-600">
                {Object.values(subjectProgress).filter(s => s.grade.startsWith("A")).length}
              </p>
              <p className="text-xs text-slate-600">A Grades</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {Object.values(subjectProgress).filter(s => s.grade.startsWith("B")).length}
              </p>
              <p className="text-xs text-slate-600">B Grades</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {Object.values(subjectProgress).filter(s => s.trend === "up").length}
              </p>
              <p className="text-xs text-slate-600">Improving</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-700">
                {Math.round(Object.values(subjectProgress).reduce((acc, s) => acc + s.progress, 0) / 4)}%
              </p>
              <p className="text-xs text-slate-600">Avg Progress</p>
            </div>
          </div>
        </div>

        {/* Grade Trend Chart Placeholder */}
        <div className="bg-slate-50 rounded-lg p-8 text-center">
          <BarChart3 className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Grade Trend Analysis</p>
          <p className="text-sm text-slate-500">Interactive charts showing performance over time</p>
          <div className="mt-4 flex justify-center gap-4 text-xs">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded mr-1"></div>
              <span>Improving</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded mr-1"></div>
              <span>Stable</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded mr-1"></div>
              <span>Declining</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
