import { z } from "zod";

// Database Models
export interface DailyChallenge {
  id: number;
  studentId: string;
  challengeId: number;
  date: string;
  completed: boolean;
  eduCoinsEarned: number;
  subject: string;
  challengeType: ChallengeType;
  content: ChallengeContent;
  status: 'pending' | 'completed' | 'expired';
  createdAt: Date;
  updatedAt: Date;
}

export type ChallengeType = 
  | 'math_equation_sprint'
  | 'science_experiment_quiz'
  | 'ela_story_builder'
  | 'social_studies_map_quest'
  | 'math_geometry_challenge'
  | 'science_hypothesis_tester'
  | 'ela_vocabulary_match'
  | 'social_studies_timeline_sort'
  | 'math_word_problem_solver'
  | 'science_lab_simulation';

export interface ChallengeContent {
  title: string;
  description: string;
  instructions: string;
  questions?: ChallengeQuestion[];
  equations?: MathEquation[];
  vocabulary?: VocabularyItem[];
  timeline?: TimelineEvent[];
  locations?: MapLocation[];
  geometry?: GeometryProblem[];
  wordProblems?: WordProblem[];
  labSimulation?: LabSimulation;
  storyPrompt?: string;
  hypothesis?: HypothesisTest;
  rewardCoins: number;
  estimatedTime: string;
  difficulty: 'easy' | 'medium' | 'hard';
  gradeLevel: string;
  learningObjectives: string[];
}

export interface ChallengeQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';
  options?: string[];
  correctAnswer?: string | number;
  explanation: string;
  points: number;
}

export interface MathEquation {
  id: string;
  equation: string;
  answer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface VocabularyItem {
  id: string;
  word: string;
  definition: string;
  example: string;
  partOfSpeech: string;
}

export interface TimelineEvent {
  id: string;
  event: string;
  date: string;
  description: string;
  significance: string;
}

export interface MapLocation {
  id: string;
  name: string;
  coordinates: { lat: number; lng: number };
  description: string;
  facts: string[];
}

export interface GeometryProblem {
  id: string;
  problem: string;
  diagram?: string;
  answer: number;
  explanation: string;
  formula: string;
}

export interface WordProblem {
  id: string;
  problem: string;
  answer: number;
  explanation: string;
  steps: string[];
}

export interface LabSimulation {
  title: string;
  description: string;
  materials: string[];
  procedure: string[];
  observations: string[];
  questions: ChallengeQuestion[];
}

export interface HypothesisTest {
  scenario: string;
  hypothesis: string;
  variables: string[];
  questions: ChallengeQuestion[];
}

export interface ChallengeCompletion {
  id: number;
  challengeId: number;
  studentId: string;
  completedAt: Date;
  score: number;
  answers: Record<string, any>;
  rewardClaimed: boolean;
  eduCoinsEarned: number;
}

export interface StudentChallengeHistory {
  studentId: string;
  completedChallenges: DailyChallenge[];
  currentStreak: number;
  longestStreak: number;
  totalEduCoinsEarned: number;
  averageScore: number;
  favoriteSubject: string;
  lastCompletionDate?: Date;
}

export interface ChallengePreferences {
  studentId: string;
  preferredSubjects: string[];
  preferredDifficulty: 'easy' | 'medium' | 'hard';
  preferredTypes: ChallengeType[];
  recentChallenges: number[]; // Challenge IDs completed in last 3 days
  performanceBySubject: Record<string, { averageScore: number; totalChallenges: number }>;
}

export const CHALLENGE_CONFIGS: Record<ChallengeType, {
  title: string;
  description: string;
  rewardCoins: number;
  estimatedTime: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
}> = {
  math_equation_sprint: {
    title: "Math Equation Sprint",
    description: "Solve 6 equations quickly and accurately",
    rewardCoins: 20,
    estimatedTime: "10-15 minutes",
    subject: "Mathematics",
    difficulty: "medium"
  },
  science_experiment_quiz: {
    title: "Science Experiment Quiz",
    description: "Test your knowledge with 4 experiment-based questions",
    rewardCoins: 18,
    estimatedTime: "8-12 minutes",
    subject: "Science",
    difficulty: "medium"
  },
  ela_story_builder: {
    title: "ELA Story Builder",
    description: "Create a creative story (100-150 words)",
    rewardCoins: 25,
    estimatedTime: "15-20 minutes",
    subject: "English Language Arts",
    difficulty: "medium"
  },
  social_studies_map_quest: {
    title: "Social Studies Map Quest",
    description: "Explore 5 locations and learn their significance",
    rewardCoins: 18,
    estimatedTime: "12-15 minutes",
    subject: "Social Studies",
    difficulty: "easy"
  },
  math_geometry_challenge: {
    title: "Math Geometry Challenge",
    description: "Solve 4 geometry problems using formulas",
    rewardCoins: 20,
    estimatedTime: "12-18 minutes",
    subject: "Mathematics",
    difficulty: "hard"
  },
  science_hypothesis_tester: {
    title: "Science Hypothesis Tester",
    description: "Test a hypothesis with 3 follow-up questions",
    rewardCoins: 22,
    estimatedTime: "10-15 minutes",
    subject: "Science",
    difficulty: "hard"
  },
  ela_vocabulary_match: {
    title: "ELA Vocabulary Match",
    description: "Match 12 vocabulary words with definitions",
    rewardCoins: 20,
    estimatedTime: "8-12 minutes",
    subject: "English Language Arts",
    difficulty: "easy"
  },
  social_studies_timeline_sort: {
    title: "Social Studies Timeline Sort",
    description: "Sort 6 historical events in chronological order",
    rewardCoins: 18,
    estimatedTime: "10-15 minutes",
    subject: "Social Studies",
    difficulty: "medium"
  },
  math_word_problem_solver: {
    title: "Math Word Problem Solver",
    description: "Solve 3 word problems step by step",
    rewardCoins: 22,
    estimatedTime: "15-20 minutes",
    subject: "Mathematics",
    difficulty: "hard"
  },
  science_lab_simulation: {
    title: "Science Lab Simulation",
    description: "Complete a virtual lab experiment with 3 questions",
    rewardCoins: 25,
    estimatedTime: "15-20 minutes",
    subject: "Science",
    difficulty: "hard"
  }
};

export interface EduCoins {
  id: number;
  studentId: string;
  balance: number;
  updatedAt: string;
}

// Zod Schemas for validation
export const ChallengeContentSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  type: z.enum(['quiz', 'puzzle', 'writing', 'math', 'science', 'reading']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  questions: z.array(z.object({
    id: z.string(),
    question: z.string(),
    type: z.enum(['multiple-choice', 'true-false', 'short-answer']),
    options: z.array(z.string()).optional(),
    correctAnswer: z.union([z.string(), z.number()]),
    explanation: z.string(),
    points: z.number()
  })).optional(),
  puzzle: z.object({
    puzzle: z.string(),
    hint: z.string().optional(),
    solution: z.string(),
    explanation: z.string()
  }).optional(),
  writing: z.object({
    prompt: z.string(),
    wordCount: z.number(),
    criteria: z.array(z.string()),
    example: z.string().optional()
  }).optional(),
  estimatedTime: z.string(),
  learningObjectives: z.array(z.string())
});

export const DailyChallengeSchema = z.object({
  studentId: z.string(),
  date: z.string(),
  challengeType: z.enum(['quiz', 'puzzle', 'writing', 'math', 'science', 'reading']),
  content: ChallengeContentSchema,
  status: z.enum(['pending', 'completed', 'expired']).default('pending'),
  rewardCoins: z.number().default(10)
});

export const ChallengeCompletionSchema = z.object({
  challengeId: z.number(),
  studentId: z.string(),
  score: z.number().min(0).max(100),
  rewardClaimed: z.boolean().default(false)
});

// Student Performance Data for AI generation
export interface StudentPerformance {
  studentId: string;
  gradeLevel: string;
  subjects: {
    [subject: string]: {
      averageScore: number;
      recentTopics: string[];
      strengths: string[];
      weaknesses: string[];
      learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
    };
  };
  recentChallenges: {
    type: string;
    score: number;
    completedAt: string;
  }[];
  preferences: {
    preferredChallengeTypes: string[];
    difficultyPreference: 'easy' | 'medium' | 'hard';
    timePreference: 'short' | 'medium' | 'long';
  };
}

// API Response Types
export interface DailyChallengeResponse {
  success: boolean;
  challenge?: DailyChallenge;
  error?: string;
}

export interface ChallengeCompletionResponse {
  success: boolean;
  reward: number;
  newBalance: number;
  streak?: number;
  error?: string;
}

export interface EduCoinsResponse {
  success: boolean;
  balance: number;
  error?: string;
}

export interface ChallengeGenerationRequest {
  studentId: string;
  performanceData: StudentPerformance;
  preferredType?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
} 