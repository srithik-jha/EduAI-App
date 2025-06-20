import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, Users, TrendingUp, CheckCircle } from "lucide-react";

interface ClassOverviewProps {
  dashboard: any;
}

export default function ClassOverview({ dashboard }: ClassOverviewProps) {
  const stats = {
    averageGrade: 87,
    attendance: 94,
    engagement: 92
  };

  return (
    <Card className="edu-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center">
          <BarChart3 className="w-5 h-5 mr-2" />
          Class Overview
        </CardTitle>
        <Select defaultValue="all">
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            <SelectItem value="algebra1-p1">Algebra I - Period 1</SelectItem>
            <SelectItem value="algebra1-p3">Algebra I - Period 3</SelectItem>
            <SelectItem value="geometry-p5">Geometry - Period 5</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Average Grade</p>
                <p className="text-2xl font-bold text-blue-700">{stats.averageGrade}%</p>
              </div>
              <TrendingUp className="w-6 h-6 text-blue-500" />
            </div>
          </div>
          <div className="bg-green-50 rounded-lg p-4 border border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Attendance</p>
                <p className="text-2xl font-bold text-green-700">{stats.attendance}%</p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </div>
          <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Engagement</p>
                <p className="text-2xl font-bold text-orange-700">{stats.engagement}%</p>
              </div>
              <Users className="w-6 h-6 text-orange-500" />
            </div>
          </div>
        </div>
        
        {/* Performance Chart Placeholder */}
        <div className="bg-slate-50 rounded-lg p-8 text-center">
          <BarChart3 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Class Performance Analytics</p>
          <p className="text-sm text-slate-500">Interactive charts showing student progress over time</p>
        </div>
      </CardContent>
    </Card>
  );
}
