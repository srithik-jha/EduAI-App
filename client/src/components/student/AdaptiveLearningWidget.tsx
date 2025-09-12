import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAdaptiveLearning } from './AdaptiveLearningProvider';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Lightbulb, 
  BookOpen, 
  Target,
  Clock,
  Star,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

interface AdaptiveLearningWidgetProps {
  subject?: string;
  showRecommendations?: boolean;
}

export default function AdaptiveLearningWidget({ 
  subject, 
  showRecommendations = true 
}: AdaptiveLearningWidgetProps) {
  const { 
    recommendations, 
    currentDifficulty, 
    hints, 
    alternativeResources, 
    getRecommendations, 
    isLoading 
  } = useAdaptiveLearning();
  
  const [showHints, setShowHints] = useState(false);
  const [showResources, setShowResources] = useState(false);

  useEffect(() => {
    if (subject) {
      getRecommendations(subject);
    }
  }, [subject, getRecommendations]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRecommendationIcon = (type: string) => {
    switch (type) {
      case 'difficulty_increase': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'difficulty_decrease': return <TrendingDown className="w-4 h-4 text-blue-600" />;
      case 'pace_adjustment': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'additional_resources': return <BookOpen className="w-4 h-4 text-purple-600" />;
      default: return <Brain className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Adaptive Learning Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">Current Difficulty</p>
              <Badge className={getDifficultyColor(currentDifficulty)}>
                {currentDifficulty}
              </Badge>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => getRecommendations(subject)}
              disabled={isLoading}
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </Button>
          </div>
          
          {subject && (
            <div className="text-sm text-gray-600">
              <p>Subject: <span className="font-medium">{subject}</span></p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recommendations */}
      {showRecommendations && recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  {getRecommendationIcon(rec.type)}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{rec.message}</p>
                    {rec.suggestion && (
                      <p className="text-xs text-gray-600 mt-1">
                        Suggestion: {rec.suggestion}
                      </p>
                    )}
                    {rec.resources && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-600 mb-1">Additional Resources:</p>
                        <div className="flex flex-wrap gap-1">
                          {rec.resources.map((resource: string, idx: number) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {resource}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Hints */}
      {hints.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              Helpful Hints
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {hints.map((hint, index) => (
                <div key={index} className="flex items-start gap-2 p-2 bg-yellow-50 rounded">
                  <Star className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">{hint}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alternative Resources */}
      {alternativeResources.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Alternative Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alternativeResources.map((resource, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                  <ArrowRight className="w-4 h-4 text-blue-600" />
                  <p className="text-sm">{resource}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Recommendations */}
      {showRecommendations && recommendations.length === 0 && !isLoading && (
        <Card>
          <CardContent className="text-center py-8">
            <Brain className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">No recommendations available yet</p>
            <p className="text-sm text-gray-400">
              Complete some activities to get personalized recommendations
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}