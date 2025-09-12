import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface AdaptiveLearningContextType {
  recommendations: any[];
  currentDifficulty: string;
  hints: string[];
  alternativeResources: string[];
  updatePerformance: (data: any) => Promise<void>;
  getRecommendations: (subject?: string) => Promise<void>;
  getHints: (subject: string, activityId: string, difficulty: string) => Promise<void>;
  isLoading: boolean;
}

const AdaptiveLearningContext = createContext<AdaptiveLearningContextType | undefined>(undefined);

export const useAdaptiveLearning = () => {
  const context = useContext(AdaptiveLearningContext);
  if (!context) {
    throw new Error('useAdaptiveLearning must be used within an AdaptiveLearningProvider');
  }
  return context;
};

interface AdaptiveLearningProviderProps {
  children: React.ReactNode;
}

export const AdaptiveLearningProvider: React.FC<AdaptiveLearningProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [currentDifficulty, setCurrentDifficulty] = useState<string>('beginner');
  const [hints, setHints] = useState<string[]>([]);
  const [alternativeResources, setAlternativeResources] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const updatePerformance = async (data: {
    subject: string;
    activityId: string;
    score: number;
    timeSpent: number;
    difficulty: string;
    hintsUsed?: number;
  }) => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/adaptive-learning/${user.id}/performance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json();
        
        // Update difficulty if changed
        if (result.nextDifficulty && result.nextDifficulty !== currentDifficulty) {
          setCurrentDifficulty(result.nextDifficulty);
          toast({
            title: "Difficulty Adjusted",
            description: `Your learning difficulty has been adjusted to ${result.nextDifficulty}`,
          });
        }

        // Set hints if provided
        if (result.hints) {
          setHints(result.hints);
        }

        // Set alternative resources if provided
        if (result.alternativeResources) {
          setAlternativeResources(result.alternativeResources);
        }

        // Show performance feedback
        if (data.score >= 85) {
          toast({
            title: "Excellent Work!",
            description: "You're mastering this concept!",
          });
        } else if (data.score < 60) {
          toast({
            title: "Keep Practicing",
            description: "Don't worry, practice makes perfect!",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      console.error('Error updating performance:', error);
      toast({
        title: "Error",
        description: "Failed to update performance data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRecommendations = async (subject?: string) => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      const url = `/api/adaptive-learning/${user.id}/recommendations${subject ? `?subject=${subject}&currentDifficulty=${currentDifficulty}` : ''}`;
      const response = await fetch(url);

      if (response.ok) {
        const result = await response.json();
        setRecommendations(result.recommendations || []);
      }
    } catch (error) {
      console.error('Error getting recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getHints = async (subject: string, activityId: string, difficulty: string) => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/adaptive-learning/${user.id}/hints?subject=${subject}&activityId=${activityId}&difficulty=${difficulty}`);

      if (response.ok) {
        const result = await response.json();
        setHints(result.hints || []);
      }
    } catch (error) {
      console.error('Error getting hints:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load initial recommendations when user changes
  useEffect(() => {
    if (user?.id) {
      getRecommendations();
    }
  }, [user?.id]);

  const value: AdaptiveLearningContextType = {
    recommendations,
    currentDifficulty,
    hints,
    alternativeResources,
    updatePerformance,
    getRecommendations,
    getHints,
    isLoading,
  };

  return (
    <AdaptiveLearningContext.Provider value={value}>
      {children}
    </AdaptiveLearningContext.Provider>
  );
};

export default AdaptiveLearningProvider;