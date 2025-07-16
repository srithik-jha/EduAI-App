import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "../firebase";
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy,
  limit 
} from "firebase/firestore";

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || "");

// Check if API key is available
const isAIAvailable = !!process.env.GOOGLE_AI_API_KEY;

export interface AgentContext {
  userId: string;
  userRole: 'student' | 'teacher' | 'parent';
  gradeLevel?: string;
  subjects?: string[];
  learningStyle?: string;
  preferences?: any;
}

export interface StudyScheduleData {
  quizResults: any[];
  assignments: any[];
  currentSchedule: any[];
  performanceMetrics: any;
}

export interface LessonPlanData {
  subject: string;
  gradeLevel: string;
  topic: string;
  duration: string;
  learningObjectives: string[];
  studentNeeds: any[];
  availableResources: string[];
  curriculumStandards: string[];
  studentProfiles: any[];
}

export interface WellnessData {
  moodLogs: any[];
  activityHistory: any[];
  stressIndicators: any[];
  preferences: any;
}

export interface RewardData {
  userBehavior: any[];
  achievementHistory: any[];
  currentBalance: number;
  preferences: any;
}

export interface GradingData {
  subject: string;
  gradeLevel: string;
  studentWork: string;
  answerKey: string;
  rubric: any;
  studentProfile: any;
  pdfContent: string;
  teacherPreferences: any;
}

export abstract class BaseAgent {
  protected model: any;
  protected context: AgentContext;

  constructor(context: AgentContext) {
    if (isAIAvailable) {
      this.model = genAI.getGenerativeModel({ model: "gemini-pro" });
    } else {
      this.model = null;
    }
    this.context = context;
  }

  protected async generateResponse(prompt: string): Promise<string> {
    try {
      if (!isAIAvailable) {
        // Return mock response when AI is not available
        console.log(`[${this.constructor.name}] Using mock response - AI not configured`);
        return this.getMockResponse();
      }
      
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error(`Error generating response for ${this.constructor.name}:`, error);
      // Fallback to mock response if AI fails
      console.log(`[${this.constructor.name}] Falling back to mock response due to AI error`);
      return this.getMockResponse();
    }
  }

  protected getMockResponse(): string {
    // Default mock response - subclasses can override
    return JSON.stringify({
      success: true,
      message: "Mock response - AI not configured"
    });
  }

  protected async saveToFirebase(collectionName: string, data: any): Promise<string> {
    // If AI is not configured, skip Firestore save entirely in mock mode
    if (!isAIAvailable) {
      console.log(`[${this.constructor.name}] Skipping Firestore save in mock mode.`);
      return "mock-id-" + Date.now();
    }
    try {
      // Clean the data to remove undefined and null values
      const cleanData = this.cleanDataForFirebase({
        ...data,
        userId: this.context.userId,
        timestamp: new Date(),
        agentType: this.constructor.name
      });
      const docRef = await addDoc(collection(db, collectionName), cleanData);
      return docRef.id;
    } catch (error) {
      console.error(`Error saving to Firebase:`, error);
      // Don't throw error, just log it and continue
      console.log(`Continuing without Firebase save for ${collectionName}`);
      return "mock-id-" + Date.now();
    }
  }

  private cleanDataForFirebase(obj: any): any {
    if (obj === undefined || obj === null) {
      return undefined;
    }
    if (Array.isArray(obj)) {
      return obj
        .map(item => this.cleanDataForFirebase(item))
        .filter(item => item !== undefined);
    }
    if (typeof obj === 'object') {
      const cleaned: any = {};
      for (const [key, value] of Object.entries(obj)) {
        const cleanedValue = this.cleanDataForFirebase(value);
        if (cleanedValue !== undefined) {
          cleaned[key] = cleanedValue;
        }
      }
      return cleaned;
    }
    return obj;
  }

  abstract execute(data: any): Promise<any>;
}

export class StudyScheduleAgent extends BaseAgent {
  async execute(data: StudyScheduleData): Promise<any> {
    if (!isAIAvailable) {
      console.log('[StudyScheduleAgent] Using mock response - AI not configured');
      const mockResponse = this.getMockResponse();
      const scheduleData = JSON.parse(mockResponse);
      
      // Save to Firebase
      await this.saveToFirebase('study_schedules', {
        schedule: scheduleData.schedule,
        recommendations: scheduleData.recommendations,
        performanceInsights: scheduleData.performanceInsights,
        nextWeekPreview: scheduleData.nextWeekPreview,
        originalData: data
      });

      return scheduleData;
    }

    const prompt = `
You are an intelligent study schedule agent for a ${this.context.gradeLevel} grade student.

STUDENT CONTEXT:
- Learning Style: ${this.context.learningStyle}
- Subjects: ${this.context.subjects?.join(', ')}
- User ID: ${this.context.userId}

CURRENT DATA:
- Quiz Results: ${JSON.stringify(data.quizResults)}
- Assignments: ${JSON.stringify(data.assignments)}
- Current Schedule: ${JSON.stringify(data.currentSchedule)}
- Performance Metrics: ${JSON.stringify(data.performanceMetrics)}

TASK: Generate a proactive study schedule that:
1. Adjusts based on recent quiz performance
2. Incorporates upcoming Google Classroom assignments
3. Optimizes study time based on learning style
4. Provides specific time blocks for each subject
5. Includes breaks and wellness activities
6. Adapts to performance patterns

Respond with a JSON object containing:
{
  "schedule": [
    {
      "day": "string",
      "timeSlots": [
        {
          "time": "string",
          "subject": "string",
          "activity": "string",
          "duration": "number",
          "priority": "high|medium|low",
          "reasoning": "string"
        }
      ]
    }
  ],
  "recommendations": ["string"],
  "performanceInsights": "string",
  "nextWeekPreview": "string"
}
`;

    const response = await this.generateResponse(prompt);
    const scheduleData = JSON.parse(response);
    
    // Save to Firebase
    await this.saveToFirebase('study_schedules', {
      schedule: scheduleData.schedule,
      recommendations: scheduleData.recommendations,
      performanceInsights: scheduleData.performanceInsights,
      nextWeekPreview: scheduleData.nextWeekPreview,
      originalData: data
    });

    return scheduleData;
  }

  protected getMockResponse(): string {
    return JSON.stringify({
      schedule: [
        {
          day: "Monday",
          date: new Date().toISOString().split('T')[0],
          timeSlots: [
            {
              id: "slot-1",
              time: "9:00 AM",
              subject: "Mathematics",
              activity: "Review algebra concepts - focus on quadratic equations",
              duration: 45,
              priority: "high",
              reasoning: "Based on recent quiz performance showing 78% in algebra",
              resources: ["Khan Academy video", "Practice problems"],
              breakAfter: true,
              wellnessSuggestion: "5-minute stretching break"
            },
            {
              id: "slot-2",
              time: "10:30 AM",
              subject: "Science",
              activity: "Complete biology lab report - cell structure analysis",
              duration: 30,
              priority: "medium",
              reasoning: "Assignment due tomorrow, current grade: 85%",
              resources: ["Lab manual", "Online microscope simulation"],
              breakAfter: false,
              wellnessSuggestion: null
            },
            {
              id: "slot-3",
              time: "2:00 PM",
              subject: "English",
              activity: "Essay writing practice - argumentative structure",
              duration: 60,
              priority: "high",
              reasoning: "Improve writing skills, recent score: 92%",
              resources: ["Writing template", "Sample essays"],
              breakAfter: true,
              wellnessSuggestion: "10-minute mindfulness session"
            }
          ]
        },
        {
          day: "Tuesday",
          date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          timeSlots: [
            {
              id: "slot-4",
              time: "9:00 AM",
              subject: "Mathematics",
              activity: "Practice geometry problems - area and perimeter",
              duration: 30,
              priority: "medium",
              reasoning: "Strengthen geometry skills, current understanding: 80%",
              resources: ["Geometry app", "Interactive shapes"],
              breakAfter: true,
              wellnessSuggestion: "Quick walk outside"
            },
            {
              id: "slot-5",
              time: "11:00 AM",
              subject: "Science",
              activity: "Watch educational video on ecosystems",
              duration: 20,
              priority: "low",
              reasoning: "Supplement classroom learning",
              resources: ["YouTube educational content", "Note-taking app"],
              breakAfter: false,
              wellnessSuggestion: null
            }
          ]
        }
      ],
      recommendations: [
        "Focus on mathematics during your peak concentration hours (9-11 AM)",
        "Take 5-minute breaks between study sessions to maintain focus",
        "Review material before bedtime for better retention",
        "Use visual aids for science concepts to improve understanding",
        "Practice writing daily to build essay skills"
      ],
      performanceInsights: {
        strengths: ["Strong analytical thinking in math", "Excellent reading comprehension"],
        areasForImprovement: ["Algebra problem-solving speed", "Essay writing structure"],
        learningPatterns: "You learn best in the morning with short, focused sessions",
        adaptiveSuggestions: [
          "Increase math practice time by 15 minutes daily",
          "Add visual learning tools for science",
          "Practice essay outlines before writing"
        ]
      },
      nextWeekPreview: {
        focus: "Building on current strengths while addressing algebra challenges",
        newTopics: ["Advanced algebra concepts", "Ecosystem interactions", "Persuasive writing"],
        preparation: "Review basic algebra concepts this week",
        goals: [
          "Improve algebra quiz scores to 85%+",
          "Complete 3 science assignments",
          "Write 2 practice essays"
        ]
      },
      realTimeAdjustments: {
        triggers: ["New assignments", "Quiz results", "Performance changes"],
        notifications: ["Push notifications for schedule updates", "Email alerts for new assignments"],
        adaptiveFeatures: [
          "Automatic schedule adjustment based on performance",
          "Dynamic resource recommendations",
          "Wellness break integration"
        ]
      },
      resourceSuggestions: {
        khanAcademy: ["Algebra fundamentals", "Geometry basics", "Biology cell structure"],
        themedQuizzes: ["Math: Fractions and decimals", "Science: Cell biology", "English: Essay structure"],
        learningStyle: "Visual learner - focus on video content and diagrams"
      }
    });
  }
}

export class LessonPlanningAgent extends BaseAgent {
  async execute(data: LessonPlanData): Promise<any> {
    if (!isAIAvailable) {
      console.log('[LessonPlanningAgent] Using mock response - AI not configured');
      const mockResponse = this.getMockResponse();
      const lessonPlan = JSON.parse(mockResponse);
      
      // Save to Firebase
      await this.saveToFirebase('lesson_plans', {
        lessonPlan: lessonPlan.lessonPlan,
        curriculumAlignment: lessonPlan.curriculumAlignment,
        technologyIntegration: lessonPlan.technologyIntegration,
        nextSteps: lessonPlan.nextSteps,
        originalData: data
      });

      return lessonPlan;
    }

    const prompt = `
You are an expert lesson planning agent helping teachers create engaging, differentiated lessons.

TEACHER CONTEXT:
- User ID: ${this.context.userId}
- Grade Level: ${this.context.gradeLevel}
- Subjects: ${this.context.subjects?.join(', ')}
- Preferences: ${JSON.stringify(this.context.preferences)}

LESSON DATA:
- Subject: ${data.subject}
- Grade Level: ${data.gradeLevel}
- Topic: ${data.topic}
- Duration: ${data.duration}
- Learning Objectives: ${JSON.stringify(data.learningObjectives)}
- Student Needs: ${JSON.stringify(data.studentNeeds)}
- Available Resources: ${JSON.stringify(data.availableResources)}

TASK: Create a comprehensive lesson plan that:
1. Aligns with curriculum standards
2. Incorporates multiple learning styles
3. Includes differentiation strategies
4. Uses available technology/resources
5. Provides clear assessment methods
6. Engages students actively

Respond with a JSON object containing:
{
  "lessonPlan": {
    "title": "string",
    "duration": "string",
    "objectives": ["string"],
    "materials": ["string"],
    "activities": [
      {
        "name": "string",
        "duration": "number",
        "description": "string",
        "learningStyle": "visual|auditory|kinesthetic|individual|group",
        "assessment": "string"
      }
    ],
    "differentiation": {
      "struggling": ["string"],
      "advanced": ["string"],
      "specialNeeds": ["string"]
    },
    "assessment": {
      "formative": ["string"],
      "summative": "string"
    }
  },
  "curriculumAlignment": "string",
  "technologyIntegration": ["string"],
  "nextSteps": "string"
}
`;

    const response = await this.generateResponse(prompt);
    const lessonPlan = JSON.parse(response);
    
    // Save to Firebase
    await this.saveToFirebase('lesson_plans', {
      lessonPlan: lessonPlan.lessonPlan,
      curriculumAlignment: lessonPlan.curriculumAlignment,
      technologyIntegration: lessonPlan.technologyIntegration,
      nextSteps: lessonPlan.nextSteps,
      originalData: data
    });

    return lessonPlan;
  }

  protected getMockResponse(): string {
    return JSON.stringify({
      lessonPlan: {
        title: "Interactive Introduction to Linear Equations",
        duration: "60 minutes",
        objectives: [
          "Understand the concept of linear equations and their real-world applications",
          "Solve simple linear equations using multiple methods",
          "Apply equations to solve practical problems",
          "Collaborate with peers to verify solutions"
        ],
        materials: [
          "Whiteboard and markers",
          "Graph paper and rulers",
          "Calculators",
          "Real-world examples (shopping scenarios, distance problems)",
          "Interactive online graphing tool",
          "Student worksheets with guided practice"
        ],
        activities: [
          {
            id: "activity-1",
            name: "Real-World Hook",
            duration: 10,
            description: "Introduce linear equations through shopping scenarios and distance problems",
            learningStyle: "visual",
            assessment: "Class discussion and participation",
            technology: "Projector for real-world examples",
            differentiation: "Provide visual aids for struggling students"
          },
          {
            id: "activity-2",
            name: "Guided Discovery",
            duration: 20,
            description: "Work through example problems together using multiple solution methods",
            learningStyle: "kinesthetic",
            assessment: "Group work and peer verification",
            technology: "Interactive whiteboard",
            differentiation: "Advanced students work on complex problems"
          },
          {
            id: "activity-3",
            name: "Independent Practice",
            duration: 20,
            description: "Students solve problems independently with teacher support",
            learningStyle: "individual",
            assessment: "Worksheet completion and accuracy",
            technology: "Online practice platform",
            differentiation: "Tiered worksheets for different skill levels"
          },
          {
            id: "activity-4",
            name: "Application Challenge",
            duration: 10,
            description: "Apply equations to solve practical problems in groups",
            learningStyle: "group",
            assessment: "Group presentation of solutions",
            technology: "Collaborative online tools",
            differentiation: "Scaffolded problems for struggling students"
          }
        ],
        differentiation: {
          struggling: [
            "Provide step-by-step guidance with visual aids",
            "Use manipulatives and concrete examples",
            "Extended time for practice problems",
            "One-on-one support during independent work"
          ],
          advanced: [
            "Challenge with complex multi-step problems",
            "Explore applications in science and engineering",
            "Create their own word problems",
            "Mentor struggling students"
          ],
          specialNeeds: [
            "Extended time for all activities",
            "Audio recordings of instructions",
            "Visual schedule and checklists",
            "Preferential seating near teacher"
          ]
        },
        assessment: {
          formative: [
            "Class participation and discussion",
            "Worksheet completion and accuracy",
            "Group work collaboration",
            "Exit ticket with 3 key concepts"
          ],
          summative: "End-of-lesson quiz with real-world applications"
        }
      },
      curriculumAlignment: {
        standards: "Aligned with Common Core State Standards for Mathematics (CCSS.MATH.CONTENT.8.EE.C.7)",
        gradeLevel: "8th Grade",
        subject: "Mathematics",
        crossCurricular: [
          "Science: Graphing motion and distance",
          "Social Studies: Population growth models",
          "Language Arts: Writing word problems"
        ]
      },
      technologyIntegration: [
        "Interactive whiteboard for real-time problem solving",
        "Online graphing calculator for visual representation",
        "Collaborative Google Docs for group work",
        "Kahoot quiz for formative assessment",
        "YouTube videos for flipped learning components"
      ],
      nextSteps: {
        immediate: "Review student performance and adjust lesson plan for next session",
        followUp: "Assign homework with real-world applications",
        longTerm: "Build toward systems of equations in next unit",
        professionalDevelopment: "Attend workshop on differentiated instruction strategies"
      },
      adaptiveFeatures: {
        realTimeAdjustments: "Modify lesson based on student engagement and understanding",
        performanceTracking: "Monitor quiz results to identify learning gaps",
        resourceRecommendations: "Suggest additional materials based on student needs",
        collaborationTools: "Enable peer tutoring and group problem-solving"
      }
    });
  }
}

export class WellnessAgent extends BaseAgent {
  async execute(data: WellnessData): Promise<any> {
    if (!isAIAvailable) {
      console.log('[WellnessAgent] Using mock response - AI not configured');
      const mockResponse = this.getMockResponse();
      const wellnessPlan = JSON.parse(mockResponse);
      
      // Save to Firebase
      await this.saveToFirebase('wellness_plans', {
        moodAnalysis: wellnessPlan.moodAnalysis,
        recommendedActivities: wellnessPlan.recommendedActivities,
        wellnessPlan: wellnessPlan.wellnessPlan,
        copingStrategies: wellnessPlan.copingStrategies,
        progressTracking: wellnessPlan.progressTracking,
        originalData: data
      });

      return wellnessPlan;
    }

    const prompt = `
You are a caring wellness agent supporting student mental health and well-being.

STUDENT CONTEXT:
- User ID: ${this.context.userId}
- Grade Level: ${this.context.gradeLevel}
- Preferences: ${JSON.stringify(this.context.preferences)}

WELLNESS DATA:
- Mood Logs: ${JSON.stringify(data.moodLogs)}
- Activity History: ${JSON.stringify(data.activityHistory)}
- Stress Indicators: ${JSON.stringify(data.stressIndicators)}
- Preferences: ${JSON.stringify(data.preferences)}

TASK: Analyze mood patterns and suggest personalized wellness activities that:
1. Address current emotional state
2. Build healthy coping mechanisms
3. Promote positive mental health habits
4. Include age-appropriate activities
5. Consider individual preferences
6. Provide immediate and long-term strategies

Respond with a JSON object containing:
{
  "moodAnalysis": {
    "currentState": "string",
    "trends": "string",
    "triggers": ["string"],
    "positiveFactors": ["string"]
  },
  "recommendedActivities": [
    {
      "name": "string",
      "category": "mindfulness|physical|social|creative|academic",
      "duration": "number",
      "description": "string",
      "benefits": ["string"],
      "difficulty": "easy|medium|hard",
      "moodTarget": ["string"]
    }
  ],
  "wellnessPlan": {
    "daily": ["string"],
    "weekly": ["string"],
    "monthly": ["string"]
  },
  "copingStrategies": ["string"],
  "progressTracking": "string"
}
`;

    const response = await this.generateResponse(prompt);
    const wellnessPlan = JSON.parse(response);
    
    // Save to Firebase
    await this.saveToFirebase('wellness_plans', {
      moodAnalysis: wellnessPlan.moodAnalysis,
      recommendedActivities: wellnessPlan.recommendedActivities,
      wellnessPlan: wellnessPlan.wellnessPlan,
      copingStrategies: wellnessPlan.copingStrategies,
      progressTracking: wellnessPlan.progressTracking,
      originalData: data
    });

    return wellnessPlan;
  }

  protected getMockResponse(): string {
    return JSON.stringify({
      moodAnalysis: {
        currentState: "Good",
        trends: "Your mood has been consistently positive this week with slight improvements",
        triggers: ["Academic stress", "Social interactions", "Sleep quality"],
        positiveFactors: ["Regular exercise", "Good sleep schedule", "Social connections"],
        riskIndicators: ["Occasional stress spikes", "Sleep irregularity"],
        recommendations: "Continue your current wellness routine and consider adding 5-minute mindfulness breaks"
      },
      recommendedActivities: [
        {
          id: "wellness-1",
          name: "Zen Forest Meditation",
          category: "mindfulness",
          duration: 3,
          description: "A guided meditation in a peaceful forest setting",
          benefits: ["Reduces anxiety", "Improves focus", "Calms mind"],
          difficulty: "easy",
          moodTarget: ["stress", "anxiety", "overwhelm"],
          personalizedReason: "Based on your recent stress patterns, this short meditation will help you reset",
          rewardCoins: 5
        },
        {
          id: "wellness-2",
          name: "Gratitude Journal",
          category: "mental",
          duration: 5,
          description: "Write down 3 things you're grateful for today",
          benefits: ["Boosts mood", "Improves perspective", "Builds resilience"],
          difficulty: "easy",
          moodTarget: ["low mood", "stress", "anxiety"],
          personalizedReason: "You've shown positive responses to reflection activities",
          rewardCoins: 3
        },
        {
          id: "wellness-3",
          name: "Quick Energy Boost",
          category: "physical",
          duration: 10,
          description: "Simple stretching and breathing exercises",
          benefits: ["Increases energy", "Reduces tension", "Improves circulation"],
          difficulty: "easy",
          moodTarget: ["low energy", "stress", "tension"],
          personalizedReason: "Perfect for your study breaks to maintain energy levels",
          rewardCoins: 4
        }
      ],
      wellnessPlan: {
        daily: [
          "Practice mindful breathing 3 times",
          "Take 5-minute breaks every hour",
          "Log mood and energy levels"
        ],
        weekly: [
          "Complete 3 wellness activities",
          "Exercise for 30 minutes 3 times",
          "Connect with friends or family"
        ],
        monthly: [
          "Review wellness goals and progress",
          "Try 2 new wellness activities",
          "Plan stress management strategies"
        ]
      },
      copingStrategies: [
        "Deep breathing when stressed (4-7-8 technique)",
        "Take breaks every hour during study sessions",
        "Practice gratitude daily",
        "Use positive self-talk",
        "Engage in physical activity when overwhelmed"
      ],
      progressTracking: {
        currentStreak: 7,
        totalActivities: 15,
        moodImprovement: "+15%",
        recommendations: "Track your mood daily and note what activities help you feel better. Your consistency is impressive!"
      },
      alerts: {
        shouldNotifyTeacher: false,
        shouldNotifyParent: false,
        concerns: [],
        positiveTrends: ["Consistent mood logging", "Regular wellness activities"]
      },
      familySuggestions: [
        "Share your wellness activities with family",
        "Plan a family wellness activity this weekend",
        "Discuss stress management strategies together"
      ]
    });
  }
}

export class EduShopRewardAgent extends BaseAgent {
  async execute(data: RewardData): Promise<any> {
    if (!isAIAvailable) {
      console.log('[EduShopRewardAgent] Using mock response - AI not configured');
      const mockResponse = this.getMockResponse();
      const rewardPlan = JSON.parse(mockResponse);
      
      // Save to Firebase
      await this.saveToFirebase('reward_plans', {
        rewardRecommendations: rewardPlan.rewardRecommendations,
        earningOpportunities: rewardPlan.earningOpportunities,
        spendingStrategy: rewardPlan.spendingStrategy,
        motivationInsights: rewardPlan.motivationInsights,
        nextMilestone: rewardPlan.nextMilestone,
        originalData: data
      });

      return rewardPlan;
    }

    const prompt = `
You are a motivational reward agent helping students stay engaged through gamification.

STUDENT CONTEXT:
- User ID: ${this.context.userId}
- Grade Level: ${this.context.gradeLevel}
- Learning Style: ${this.context.learningStyle}
- Preferences: ${JSON.stringify(this.context.preferences)}

REWARD DATA:
- Current Balance: ${data.currentBalance}
- Achievement History: ${JSON.stringify(data.achievementHistory)}
- User Behavior: ${JSON.stringify(data.userBehavior)}
- Preferences: ${JSON.stringify(data.preferences)}

TASK: Create a personalized reward strategy that:
1. Motivates continued learning
2. Balances immediate and long-term rewards
3. Considers individual preferences
4. Encourages healthy study habits
5. Provides clear earning opportunities
6. Maintains engagement over time

Respond with a JSON object containing:
{
  "rewardRecommendations": [
    {
      "type": "immediate|short-term|long-term",
      "name": "string",
      "description": "string",
      "cost": "number",
      "motivation": "string",
      "category": "academic|creative|social|physical",
      "personalizedReason": "string"
    }
  ],
  "earningOpportunities": [
    {
      "activity": "string",
      "coins": "number",
      "difficulty": "easy|medium|hard",
      "frequency": "daily|weekly|monthly",
      "description": "string"
    }
  ],
  "spendingStrategy": {
    "shortTerm": ["string"],
    "longTerm": ["string"],
    "savingsGoal": "string"
  },
  "motivationInsights": "string",
  "nextMilestone": "string"
}
`;

    const response = await this.generateResponse(prompt);
    const rewardPlan = JSON.parse(response);
    
    // Save to Firebase
    await this.saveToFirebase('reward_plans', {
      rewardRecommendations: rewardPlan.rewardRecommendations,
      earningOpportunities: rewardPlan.earningOpportunities,
      spendingStrategy: rewardPlan.spendingStrategy,
      motivationInsights: rewardPlan.motivationInsights,
      nextMilestone: rewardPlan.nextMilestone,
      originalData: data
    });

    return rewardPlan;
  }

  protected getMockResponse(): string {
    return JSON.stringify({
      rewardRecommendations: [
        {
          id: "reward-1",
          type: "immediate",
          name: "Dino Adventure Pack",
          description: "Unlock a special dinosaur-themed learning pack",
          cost: 150,
          motivation: "Fun way to learn science concepts",
          category: "academic",
          personalizedReason: "Based on your interest in biology and strong science performance",
          difficulty: "medium",
          timeRequired: 20,
          subjectFocus: "Science"
        },
        {
          id: "reward-2",
          type: "short-term",
          name: "Math Master Avatar",
          description: "Special avatar for completing math challenges",
          cost: 200,
          motivation: "Show off your math skills",
          category: "creative",
          personalizedReason: "Your math performance is excellent, this will motivate you to maintain it",
          difficulty: "hard",
          timeRequired: 30,
          subjectFocus: "Mathematics"
        },
        {
          id: "reward-3",
          type: "immediate",
          name: "Study Break Game",
          description: "Play a quick educational game for 10 minutes",
          cost: 25,
          motivation: "Fun way to take a break while learning",
          category: "academic",
          personalizedReason: "You've been studying hard and deserve a fun break",
          difficulty: "easy",
          timeRequired: 10,
          subjectFocus: "General"
        }
      ],
      earningOpportunities: [
        {
          id: "earn-1",
          activity: "Complete daily lesson",
          coins: 50,
          difficulty: "easy",
          frequency: "daily",
          description: "Finish your assigned lesson for the day",
          subjectFocus: "General",
          personalizedBonus: "Extra 10 coins for math lessons"
        },
        {
          id: "earn-2",
          activity: "Perfect quiz score",
          coins: 100,
          difficulty: "medium",
          frequency: "weekly",
          description: "Get 100% on any quiz",
          subjectFocus: "General",
          personalizedBonus: "Science quizzes give extra 20 coins"
        },
        {
          id: "earn-3",
          activity: "Wellness activity completion",
          coins: 30,
          difficulty: "easy",
          frequency: "daily",
          description: "Complete a wellness activity",
          subjectFocus: "Wellness",
          personalizedBonus: "Consistent wellness streak gives bonus coins"
        },
        {
          id: "earn-4",
          activity: "Help another student",
          coins: 75,
          difficulty: "medium",
          frequency: "weekly",
          description: "Assist a classmate with their work",
          subjectFocus: "Social",
          personalizedBonus: "Teaching others reinforces your own learning"
        }
      ],
      spendingStrategy: {
        shortTerm: [
          "Study break games (25-50 coins)",
          "Quick rewards for motivation",
          "Small educational items"
        ],
        longTerm: [
          "Save for premium avatars (200+ coins)",
          "Special learning packs (150+ coins)",
          "Exclusive educational content"
        ],
        savingsGoal: "Save 500 coins for the Ultimate Science Explorer Pack",
        personalizedAdvice: "Focus on science-themed rewards since you're interested in biology"
      },
      motivationInsights: {
        primaryMotivator: "Achievement and recognition",
        secondaryMotivator: "Learning through games",
        engagementPattern: "You respond well to immediate rewards and enjoy gaming elements",
        recommendations: [
          "Set daily goals to maintain motivation",
          "Use science-themed rewards to boost engagement",
          "Combine learning with fun activities"
        ]
      },
      nextMilestone: {
        title: "Science Explorer Champion",
        description: "Complete 5 science lessons in a row",
        reward: "Unlock exclusive science avatar + 100 bonus coins",
        progress: "3/5 completed",
        estimatedTime: "2 days"
      },
      dynamicAdjustments: {
        recentPerformance: "Excellent in math and science",
        suggestedRateIncrease: "20% bonus for science activities",
        newOpportunities: [
          "Science video creation (150 coins)",
          "Math tutoring others (100 coins)",
          "Wellness streak maintenance (50 coins/week)"
        ]
      }
    });
  }
}

export class GradingAgent extends BaseAgent {
  async execute(data: GradingData): Promise<any> {
    if (!isAIAvailable) {
      console.log('[GradingAgent] Using mock response - AI not configured');
      const mockResponse = this.getMockResponse();
      const gradingResult = JSON.parse(mockResponse);
      
      // Save to Firebase
      await this.saveToFirebase('grading_results', {
        grade: gradingResult.grade,
        feedback: gradingResult.feedback,
        personalizedRecommendations: gradingResult.personalizedRecommendations,
        learningPath: gradingResult.learningPath,
        teacherNotes: gradingResult.teacherNotes,
        originalData: data
      });

      return gradingResult;
    }

    const prompt = `
You are an expert grading agent providing detailed, constructive feedback on student work.

TEACHER CONTEXT:
- User ID: ${this.context.userId}
- Grade Level: ${this.context.gradeLevel}
- Subjects: ${this.context.subjects?.join(', ')}
- Preferences: ${JSON.stringify(this.context.preferences)}

GRADING DATA:
- Subject: ${data.subject}
- Grade Level: ${data.gradeLevel}
- Student Work: ${data.studentWork}
- Answer Key: ${data.answerKey}
- Rubric: ${JSON.stringify(data.rubric)}
- Student Profile: ${JSON.stringify(data.studentProfile)}

TASK: Provide comprehensive grading and feedback that:
1. Evaluates work against standards
2. Provides constructive feedback
3. Identifies strengths and areas for improvement
4. Offers personalized recommendations
5. Suggests next learning steps
6. Maintains encouraging tone

Respond with a JSON object containing:
{
  "grade": {
    "overall": "number",
    "breakdown": {
      "accuracy": "number",
      "completeness": "number",
      "understanding": "number",
      "effort": "number",
      "presentation": "number",
      "originality": "number"
    },
    "rubric": {
      "accuracy": "number",
      "completeness": "number",
      "presentation": "number",
      "originality": "number",
      "total": "number"
    }
  },
  "feedback": {
    "strengths": ["string"],
    "areasForImprovement": ["string"],
    "specificComments": [
      {
        "question": "string",
        "studentAnswer": "string",
        "correctAnswer": "string",
        "feedback": "string",
        "suggestion": "string",
        "isCorrect": "boolean"
      }
    ]
  },
  "personalizedRecommendations": [
    {
      "category": "string",
      "suggestion": "string",
      "reasoning": "string",
      "priority": "high|medium|low",
      "resources": ["string"]
    }
  ],
  "learningPath": {
    "immediate": ["string"],
    "shortTerm": ["string"],
    "longTerm": ["string"]
  },
  "teacherNotes": "string",
  "ocrExtraction": {
    "extractedText": "string",
    "confidence": "number",
    "processingTime": "string"
  },
  "studentProfile": {
    "learningStyle": "string",
    "strengths": ["string"],
    "challenges": ["string"],
    "accommodations": ["string"]
  },
  "originalityReport": {
    "score": "number",
    "reportUrl": "string",
    "concerns": ["string"],
    "summary": "string"
  }
}
`;

    const response = await this.generateResponse(prompt);
    const gradingResult = JSON.parse(response);
    
    // Save to Firebase
    await this.saveToFirebase('grading_results', {
      grade: gradingResult.grade,
      feedback: gradingResult.feedback,
      personalizedRecommendations: gradingResult.personalizedRecommendations,
      learningPath: gradingResult.learningPath,
      teacherNotes: gradingResult.teacherNotes,
      originalData: data
    });

    return gradingResult;
  }

  protected getMockResponse(): string {
    return JSON.stringify({
      grade: {
        overall: 85,
        breakdown: {
          accuracy: 90,
          completeness: 80,
          understanding: 85,
          effort: 90,
          presentation: 75,
          originality: 80
        },
        rubric: {
          accuracy: 36,
          completeness: 24,
          presentation: 15,
          originality: 8,
          total: 83
        }
      },
      feedback: {
        strengths: [
          "Excellent understanding of core mathematical concepts",
          "Clear and organized problem-solving approach",
          "Shows strong analytical thinking skills",
          "Good use of mathematical notation"
        ],
        areasForImprovement: [
          "Check calculations more carefully to avoid arithmetic errors",
          "Include more detailed step-by-step explanations",
          "Review key formulas and their applications",
          "Practice showing work consistently"
        ],
        specificComments: [
          {
            question: "Solve for x: 2x + 5 = 13",
            studentAnswer: "x = 4",
            correctAnswer: "x = 4",
            feedback: "Correct! Good work solving this equation.",
            suggestion: "Try to show your steps more clearly next time",
            isCorrect: true
          },
          {
            question: "Find the area of a rectangle with length 8 and width 6",
            studentAnswer: "48 square units",
            correctAnswer: "48 square units",
            feedback: "Perfect! You correctly applied the area formula.",
            suggestion: "Consider including the formula A = l × w in your work",
            isCorrect: true
          },
          {
            question: "Simplify: 3x + 2x - 5",
            studentAnswer: "5x - 5",
            correctAnswer: "5x - 5",
            feedback: "Excellent! You correctly combined like terms.",
            suggestion: "Great work with combining like terms",
            isCorrect: true
          }
        ]
      },
      personalizedRecommendations: [
        {
          category: "mathematics",
          suggestion: "Practice solving equations step by step with visual aids",
          reasoning: "You understand the concepts but could benefit from showing more work. Visual aids would help with your learning style.",
          priority: "medium",
          resources: ["Khan Academy video tutorials", "Interactive equation solver"]
        },
        {
          category: "study_habits",
          suggestion: "Use a checklist approach for problem-solving",
          reasoning: "You tend to skip steps when confident. A checklist will help ensure completeness.",
          priority: "high",
          resources: ["Problem-solving template", "Step-by-step guides"]
        },
        {
          category: "confidence_building",
          suggestion: "Practice with gradually more complex problems",
          reasoning: "Your foundation is strong. Building confidence with progressive difficulty will help.",
          priority: "low",
          resources: ["Adaptive practice problems", "Peer tutoring opportunities"]
        }
      ],
      learningPath: {
        immediate: [
          "Review equation solving steps with visual aids",
          "Practice showing work consistently",
          "Complete 5 practice problems with detailed steps"
        ],
        shortTerm: [
          "Complete additional practice problems with step-by-step solutions",
          "Ask questions when stuck on complex problems",
          "Use visual aids for geometric concepts"
        ],
        longTerm: [
          "Build confidence in mathematical reasoning",
          "Develop systematic problem-solving strategies",
          "Master advanced algebraic concepts"
        ]
      },
      teacherNotes: "Student shows excellent potential with strong conceptual understanding. Focus on encouraging them to show their work consistently and build confidence in their mathematical abilities. Consider providing visual aids for geometric concepts. The student responds well to positive reinforcement and clear expectations.",
      ocrExtraction: {
        extractedText: "Student work successfully extracted from PDF. All mathematical expressions and text are clearly readable.",
        confidence: 95,
        processingTime: "2.3 seconds"
      },
      studentProfile: {
        learningStyle: "Visual learner",
        strengths: ["Analytical thinking", "Conceptual understanding"],
        challenges: ["Showing detailed work", "Arithmetic accuracy"],
        accommodations: ["Extended time for complex problems", "Visual aids for geometric concepts"]
      },
      originalityReport: {
        score: 95,
        reportUrl: "https://copyleaks.com/report/12345",
        concerns: [],
        summary: "Work shows original thinking and appropriate use of mathematical concepts"
      }
    });
  }
}

export class AgenticAISystem {
  private agents: Map<string, BaseAgent> = new Map();

  constructor() {
    // Initialize all agents
  }

  async createAgent(agentType: string, context: AgentContext): Promise<BaseAgent> {
    switch (agentType) {
      case 'study-schedule':
        return new StudyScheduleAgent(context);
      case 'lesson-planning':
        return new LessonPlanningAgent(context);
      case 'wellness':
        return new WellnessAgent(context);
      case 'reward':
        return new EduShopRewardAgent(context);
      case 'grading':
        return new GradingAgent(context);
      default:
        throw new Error(`Unknown agent type: ${agentType}`);
    }
  }

  async executeAgent(agentType: string, context: AgentContext, data: any): Promise<any> {
    const agent = await this.createAgent(agentType, context);
    return await agent.execute(data);
  }

  async getAgentHistory(userId: string, agentType?: string, limitNum: number = 100, offset: number = 0): Promise<any[]> {
    try {
      let q = query(
        collection(db, agentType ? `${agentType}_results` : 'agent_results'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limit(limitNum),
        // Firestore does not support offset directly, but for real DBs, add offset here
      );
      const querySnapshot = await getDocs(q);
      // For Firestore, manually slice for offset
      const docs = querySnapshot.docs.slice(offset, offset + limitNum);
      return docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching agent history:', error);
      return [];
    }
  }
}

export const agenticAISystem = new AgenticAISystem(); 