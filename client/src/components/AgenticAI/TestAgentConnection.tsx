import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Brain, Heart, BookOpen, FileText, Coins } from "lucide-react";

interface TestAgentConnectionProps {
  userId: string;
  userRole: 'student' | 'teacher';
}

const TestAgentConnection: React.FC<TestAgentConnectionProps> = ({ userId, userRole }) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, any>>({});
  const { toast } = useToast();

  const testAgent = async (agentType: string) => {
    setLoading(agentType);
    try {
      let endpoint = '';
      let body: any = {
        userId,
        userRole,
        preferences: {}
      };

      switch (agentType) {
        case 'study-schedule':
          endpoint = '/api/agents/study-schedule';
          body = {
            ...body,
            gradeLevel: '10',
            subjects: ['math', 'science'],
            learningStyle: 'visual',
            quizResults: [],
            assignments: [],
            currentSchedule: [],
            performanceMetrics: {}
          };
          break;
        case 'wellness':
          endpoint = '/api/agents/wellness';
          body = {
            ...body,
            gradeLevel: '10',
            moodLogs: [],
            activityHistory: [],
            stressIndicators: []
          };
          break;
        case 'lesson-planning':
          endpoint = '/api/agents/lesson-planning';
          body = {
            ...body,
            subject: 'math',
            gradeLevel: '10',
            curriculumStandards: ['CCSS.MATH.CONTENT.HSA.REI.A.1'],
            learningObjectives: ['Solve linear equations'],
            studentProfiles: [],
            availableResources: []
          };
          break;
        case 'grading':
          endpoint = '/api/agents/grading';
          // For grading, we'd need a file upload, so we'll just test the endpoint
          body = {
            ...body,
            answerKey: 'Test answer key',
            subject: 'math',
            gradeLevel: '10',
            studentProfile: { name: 'Test Student' },
            teacherPreferences: {}
          };
          break;
        case 'reward':
          endpoint = '/api/agents/reward';
          body = {
            ...body,
            gradeLevel: '10',
            learningStyle: 'visual',
            userBehavior: [],
            achievementHistory: [],
            currentBalance: 100
          };
          break;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      
      if (data.success) {
        setResults(prev => ({ ...prev, [agentType]: data.result }));
        toast({
          title: `${agentType} Test Success`,
          description: `Agent responded successfully`,
        });
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch (error) {
      console.error(`Error testing ${agentType}:`, error);
      toast({
        title: `${agentType} Test Failed`,
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  const agents = [
    { type: 'study-schedule', name: 'Study Schedule Agent', icon: Brain, color: 'blue' },
    { type: 'wellness', name: 'Wellness Agent', icon: Heart, color: 'red' },
    { type: 'lesson-planning', name: 'Lesson Planning Agent', icon: BookOpen, color: 'purple' },
    { type: 'grading', name: 'Grading Agent', icon: FileText, color: 'green' },
    { type: 'reward', name: 'Reward Agent', icon: Coins, color: 'yellow' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Agent Connection Test</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => {
              const IconComponent = agent.icon;
              const hasResult = results[agent.type];
              
              return (
                <Card key={agent.type} className={`border-2 ${hasResult ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <IconComponent className={`w-5 h-5 text-${agent.color}-500`} />
                      <h3 className="font-medium">{agent.name}</h3>
                    </div>
                    <Button
                      onClick={() => testAgent(agent.type)}
                      disabled={loading === agent.type}
                      className="w-full"
                      variant={hasResult ? "outline" : "default"}
                    >
                      {loading === agent.type ? 'Testing...' : hasResult ? 'Test Again' : 'Test Agent'}
                    </Button>
                    {hasResult && (
                      <div className="mt-2 text-xs text-green-600">
                        ✓ Last test successful
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TestAgentConnection; 