import { 
  User, InsertUser, 
  LearningPath, InsertLearningPath,
  Assignment, InsertAssignment,
  Achievement, InsertAchievement,
  WellnessCheckin, InsertWellnessCheckin,
  Class, InsertClass,
  Activity, InsertActivity,
  Message, InsertMessage,
  AiInteraction, InsertAiInteraction,
  GeneratedContent, InsertGeneratedContent,
  ClassEnrollment, InsertClassEnrollment
} from "../shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { users, learningPaths, assignments, achievements, wellnessCheckins, classes, activities, messages, aiInteractions, generatedContent, classEnrollments } from "../shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;
  updateLastLogin(id: number): Promise<void>;
  
  // Learning Paths
  getLearningPathsByStudent(studentId: number): Promise<LearningPath[]>;
  createLearningPath(path: InsertLearningPath): Promise<LearningPath>;
  updateLearningPathProgress(id: number, progress: number): Promise<LearningPath>;
  
  // Assignments
  getAssignmentsByStudent(studentId: number): Promise<Assignment[]>;
  getAssignmentsByTeacher(teacherId: number): Promise<Assignment[]>;
  getAssignmentsByClass(classId: number): Promise<Assignment[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  updateAssignmentGrade(id: number, grade: number, feedback?: string): Promise<Assignment>;
  
  // Achievements
  getAchievementsByStudent(studentId: number): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  
  // Wellness
  getWellnessCheckinsByStudent(studentId: number): Promise<WellnessCheckin[]>;
  createWellnessCheckin(checkin: InsertWellnessCheckin): Promise<WellnessCheckin>;
  getLatestWellnessCheckin(studentId: number): Promise<WellnessCheckin | undefined>;
  
  // Classes
  getClassesByTeacher(teacherId: number): Promise<Class[]>;
  getClassesByStudent(studentId: number): Promise<Class[]>;
  createClass(classData: InsertClass): Promise<Class>;
  addStudentToClass(classId: number, studentId: number): Promise<Class>;
  
  // Activities
  getActivitiesByStudent(studentId: number, limit?: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Messages
  getMessagesByUser(userId: number): Promise<Message[]>;
  getMessagesByClass(classId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  createAnnouncement(classId: number, senderId: number, content: string): Promise<Message>;
  markMessageAsRead(messageId: number): Promise<Message>;
  
  // AI Interactions
  getAiInteractionsByStudent(studentId: number): Promise<AiInteraction[]>;
  createAiInteraction(interaction: InsertAiInteraction): Promise<AiInteraction>;
  
  // Generated Content
  getGeneratedContentByTeacher(teacherId: number): Promise<GeneratedContent[]>;
  createGeneratedContent(content: InsertGeneratedContent): Promise<GeneratedContent>;
  
  // Class Enrollments
  enrollStudentInClass(classId: number, studentId: number): Promise<ClassEnrollment>;
  getStudentsByClass(classId: number): Promise<User[]>;
  getClassByCode(classCode: string): Promise<Class | undefined>;
  
  // Gamification
  getUserCurrency(userId: number): Promise<UserCurrency | undefined>;
  updateUserCurrency(userId: number, updates: Partial<UserCurrency>): Promise<UserCurrency>;
  awardEduCoins(userId: number, amount: number, source: string): Promise<UserCurrency>;
  spendCurrency(userId: number, amount: number, currency: 'eduCoins' | 'gems'): Promise<UserCurrency>;
  
  // Shop & Inventory
  getShopItems(category?: string): Promise<ShopItem[]>;
  getUserInventory(userId: number): Promise<UserInventory[]>;
  purchaseItem(userId: number, shopItemId: number): Promise<UserInventory>;
  getUserAvatar(userId: number): Promise<UserAvatar | undefined>;
  updateUserAvatar(userId: number, avatarData: any): Promise<UserAvatar>;
  
  // Enhanced Lessons
  getLessonContent(pathId: number, topic: string): Promise<LessonContent | undefined>;
  createLessonContent(content: InsertLessonContent): Promise<LessonContent>;
  getTopicSpecificLessons(subject: string, topic: string): Promise<LessonContent[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private learningPaths: Map<number, LearningPath> = new Map();
  private assignments: Map<number, Assignment> = new Map();
  private achievements: Map<number, Achievement> = new Map();
  private wellnessCheckins: Map<number, WellnessCheckin> = new Map();
  private classes: Map<number, Class> = new Map();
  private activities: Map<number, Activity> = new Map();
  private messages: Map<number, Message> = new Map();
  private aiInteractions: Map<number, AiInteraction> = new Map();
  private generatedContent: Map<number, GeneratedContent> = new Map();
  private classEnrollments: Map<number, ClassEnrollment> = new Map();
  private userCurrencies: Map<number, UserCurrency> = new Map();
  private shopItems: Map<number, ShopItem> = new Map();
  private userInventories: Map<number, UserInventory> = new Map();
  private userAvatars: Map<number, UserAvatar> = new Map();
  private lessonContents: Map<number, LessonContent> = new Map();

  private currentUserId = 1;
  private currentLearningPathId = 1;
  private currentAssignmentId = 1;
  private currentAchievementId = 1;
  private currentWellnessId = 1;
  private currentClassId = 1;
  private currentActivityId = 1;
  private currentMessageId = 1;
  private currentAiInteractionId = 1;
  private currentGeneratedContentId = 1;
  private currentClassEnrollmentId = 1;
  private currentUserCurrencyId = 1;
  private currentShopItemId = 1;
  private currentUserInventoryId = 1;
  private currentUserAvatarId = 1;
  private currentLessonContentId = 1;

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    // Create sample users
    const student: User = {
      id: this.currentUserId++,
      username: "student1",
      password: "password123",
      email: "student@school.edu",
      role: "student",
      firstName: "Srithik",
      lastName: "Jha",
      gradeLevel: "10",
      parentId: null,
      profileImageUrl: null,
      teachingSubjects: null,
      assignedGrades: null,
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const teacher: User = {
      id: this.currentUserId++,
      username: "teacher1",
      password: "password123",
      email: "teacher@school.edu",
      role: "teacher",
      firstName: "Sonam",
      lastName: "Jha",
      gradeLevel: null,
      parentId: null,
      profileImageUrl: null,
      teachingSubjects: ["Mathematics", "Science"],
      assignedGrades: ["9", "10"],
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const student2: User = {
      id: this.currentUserId++,
      username: "student2",
      password: "password123",
      email: "priyansh@school.edu",
      role: "student",
      firstName: "Priyansh",
      lastName: "Makhija",
      gradeLevel: "10",
      parentId: null,
      profileImageUrl: null,
      teachingSubjects: null,
      assignedGrades: null,
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const parent: User = {
      id: this.currentUserId++,
      username: "parent1",
      password: "password123",
      email: "parent@email.com",
      role: "parent",
      firstName: "Michael",
      lastName: "Johnson",
      gradeLevel: null,
      parentId: null,
      profileImageUrl: null,
      teachingSubjects: null,
      assignedGrades: null,
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.users.set(student.id, student);
    this.users.set(student2.id, student2);
    this.users.set(teacher.id, teacher);
    this.users.set(parent.id, parent);

    // Create sample learning paths
    const mathPath: LearningPath = {
      id: this.currentLearningPathId++,
      title: "Algebra Fundamentals",
      studentId: student.id,
      subject: "Math",
      description: "Master basic algebraic concepts",
      progress: 75,
      totalLessons: 20,
      isActive: true,
      createdAt: new Date()
    };

    const sciencePath: LearningPath = {
      id: this.currentLearningPathId++,
      title: "Biology Basics",
      studentId: student.id,
      subject: "Science",
      description: "Introduction to cellular biology",
      progress: 45,
      totalLessons: 15,
      isActive: true,
      createdAt: new Date()
    };

    const student2MathPath: LearningPath = {
      id: this.currentLearningPathId++,
      title: "Geometry Fundamentals",
      studentId: student2.id,
      subject: "Math",
      description: "Master geometric shapes and theorems",
      progress: 60,
      totalLessons: 18,
      isActive: true,
      createdAt: new Date()
    };

    this.learningPaths.set(mathPath.id, mathPath);
    this.learningPaths.set(sciencePath.id, sciencePath);
    this.learningPaths.set(student2MathPath.id, student2MathPath);

    // Create sample assignments
    const mathAssignment: Assignment = {
      id: this.currentAssignmentId++,
      title: "Quadratic Equations Practice",
      studentId: student.id,
      subject: "Math",
      description: "Solve 10 quadratic equations using various methods",
      createdAt: new Date(),
      teacherId: teacher.id,
      classId: null,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: "pending",
      grade: null,
      feedback: null
    };

    this.assignments.set(mathAssignment.id, mathAssignment);

    // Create sample achievement
    const mathAchievement: Achievement = {
      id: this.currentAchievementId++,
      title: "Math Whiz",
      studentId: student.id,
      description: "Completed 5 math assignments with A+ grades",
      badgeType: "academic",
      earnedAt: new Date()
    };

    this.achievements.set(mathAchievement.id, mathAchievement);

    // Create sample wellness checkin
    const wellnessCheckin: WellnessCheckin = {
      id: this.currentWellnessId++,
      studentId: student.id,
      mood: "happy",
      stressLevel: 3,
      notes: "Feeling good about today's lessons",
      checkinDate: new Date()
    };

    this.wellnessCheckins.set(wellnessCheckin.id, wellnessCheckin);

    // Create sample activities
    const activity1: Activity = {
      id: this.currentActivityId++,
      type: "assignment",
      title: "Completed Math Assignment",
      studentId: student.id,
      description: "Finished quadratic equations homework",
      score: 95,
      xpEarned: 50,
      completedAt: new Date()
    };

    const activity2: Activity = {
      id: this.currentActivityId++,
      type: "game",
      title: "Math Hangman Victory",
      studentId: student.id,
      description: "Won hangman game with algebra terms",
      score: 100,
      xpEarned: 25,
      completedAt: new Date()
    };

    this.activities.set(activity1.id, activity1);
    this.activities.set(activity2.id, activity2);

    // Create sample AI interactions
    const aiInteraction1: AiInteraction = {
      id: this.currentAiInteractionId++,
      studentId: student.id,
      question: "How do I solve quadratic equations using the quadratic formula?",
      response: "The quadratic formula is x = (-b ± √(b²-4ac)) / 2a. To use it: 1) Identify coefficients a, b, and c in your equation ax² + bx + c = 0. 2) Substitute these values into the formula. 3) Calculate the discriminant (b²-4ac) first. 4) If positive, you'll get two real solutions. If zero, one solution. If negative, no real solutions.",
      subject: "Math",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
    };

    const aiInteraction2: AiInteraction = {
      id: this.currentAiInteractionId++,
      studentId: student.id,
      question: "What is photosynthesis and why is it important?",
      response: "Photosynthesis is the process by which plants convert light energy (usually from the sun) into chemical energy (glucose) using carbon dioxide and water. The equation is: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. It's crucial because it produces oxygen for us to breathe and forms the base of most food chains on Earth.",
      subject: "Science",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
    };

    const aiInteraction3: AiInteraction = {
      id: this.currentAiInteractionId++,
      studentId: student.id,
      question: "Can you help me understand slope-intercept form?",
      response: "Slope-intercept form is y = mx + b, where: m is the slope (rise over run), and b is the y-intercept (where the line crosses the y-axis). For example, in y = 2x + 3, the slope is 2 (goes up 2 units for every 1 unit right) and y-intercept is 3 (line crosses y-axis at point (0,3)).",
      subject: "Math",
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
    };

    const aiInteraction4: AiInteraction = {
      id: this.currentAiInteractionId++,
      studentId: student2.id,
      question: "What are the properties of geometric shapes?",
      response: "Different shapes have unique properties: Triangles have 3 sides and angles that sum to 180°. Squares have 4 equal sides and 4 right angles. Circles have no sides but a constant radius from center to edge. Rectangles have 4 sides with opposite sides equal and 4 right angles.",
      subject: "Math",
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000) // 6 hours ago
    };

    this.aiInteractions.set(aiInteraction1.id, aiInteraction1);
    this.aiInteractions.set(aiInteraction2.id, aiInteraction2);
    this.aiInteractions.set(aiInteraction3.id, aiInteraction3);
    this.aiInteractions.set(aiInteraction4.id, aiInteraction4);
  }

  private initializeShopItems() {
    const shopItems: ShopItem[] = [
      // Avatar Items
      {
        id: this.currentShopItemId++,
        name: "Math Wizard Hat",
        description: "Show your mathematical prowess with this magical hat",
        category: "avatar",
        price: 50,
        currency: "eduCoins",
        itemData: { type: "hat", style: "wizard", color: "blue" },
        isActive: true,
        createdAt: new Date()
      },
      {
        id: this.currentShopItemId++,
        name: "Science Star Cape",
        description: "Soar through scientific discoveries with this stellar cape",
        category: "avatar",
        price: 100,
        currency: "eduCoins",
        itemData: { type: "cape", style: "star", color: "purple" },
        isActive: true,
        createdAt: new Date()
      },
      {
        id: this.currentShopItemId++,
        name: "Explorer Backpack",
        description: "Carry all your learning tools in this adventure-ready pack",
        category: "avatar",
        price: 75,
        currency: "eduCoins",
        itemData: { type: "backpack", style: "explorer", color: "green" },
        isActive: true,
        createdAt: new Date()
      },
      // Boosters
      {
        id: this.currentShopItemId++,
        name: "Hint Token",
        description: "Get an extra hint during any quiz or lesson",
        category: "booster",
        price: 20,
        currency: "eduCoins",
        itemData: { type: "hint", uses: 1, duration: null },
        isActive: true,
        createdAt: new Date()
      },
      {
        id: this.currentShopItemId++,
        name: "Double XP Boost",
        description: "Earn double experience points for 24 hours",
        category: "booster",
        price: 40,
        currency: "eduCoins",
        itemData: { type: "xp_multiplier", multiplier: 2, duration: 24 },
        isActive: true,
        createdAt: new Date()
      },
      {
        id: this.currentShopItemId++,
        name: "Heart Refill",
        description: "Restore all your hearts instantly",
        category: "booster",
        price: 15,
        currency: "gems",
        itemData: { type: "heart_refill", amount: 5, duration: null },
        isActive: true,
        createdAt: new Date()
      },
      // Themed Packs
      {
        id: this.currentShopItemId++,
        name: "Space Explorer Pack",
        description: "Embark on cosmic adventures with space-themed lessons",
        category: "theme",
        price: 150,
        currency: "eduCoins",
        itemData: { theme: "space", subjects: ["math", "science"], duration: null },
        isActive: true,
        createdAt: new Date()
      },
      {
        id: this.currentShopItemId++,
        name: "Dino Adventure Pack",
        description: "Learn with dinosaur-themed games and activities",
        category: "theme",
        price: 120,
        currency: "eduCoins",
        itemData: { theme: "dinosaur", subjects: ["math", "history"], duration: null },
        isActive: true,
        createdAt: new Date()
      },
      // Wellness Items
      {
        id: this.currentShopItemId++,
        name: "Zen Garden Background",
        description: "A peaceful meditation background for your wellness activities",
        category: "wellness",
        price: 30,
        currency: "eduCoins",
        itemData: { type: "background", theme: "zen", meditation: true },
        isActive: true,
        createdAt: new Date()
      },
      {
        id: this.currentShopItemId++,
        name: "Mindfulness Quotes Pack",
        description: "Daily inspirational quotes for emotional well-being",
        category: "wellness",
        price: 25,
        currency: "eduCoins",
        itemData: { type: "quotes", count: 30, category: "mindfulness" },
        isActive: true,
        createdAt: new Date()
      },
      // Achievement Badges
      {
        id: this.currentShopItemId++,
        name: "Master of Fractions Badge",
        description: "Display your mastery of fractions on your profile",
        category: "badge",
        price: 75,
        currency: "eduCoins",
        itemData: { type: "badge", subject: "math", skill: "fractions" },
        isActive: true,
        createdAt: new Date()
      },
      {
        id: this.currentShopItemId++,
        name: "Kindness Champion Badge",
        description: "Show others your commitment to kindness and empathy",
        category: "badge",
        price: 60,
        currency: "eduCoins",
        itemData: { type: "badge", category: "social", skill: "kindness" },
        isActive: true,
        createdAt: new Date()
      },
      // Social Items
      {
        id: this.currentShopItemId++,
        name: "High-Five Animation",
        description: "Celebrate your peers' achievements with this cheerful animation",
        category: "social",
        price: 15,
        currency: "eduCoins",
        itemData: { type: "animation", style: "high_five", uses: 5 },
        isActive: true,
        createdAt: new Date()
      },
      {
        id: this.currentShopItemId++,
        name: "Great Job Shout-out",
        description: "Send encouraging messages to classmates",
        category: "social",
        price: 10,
        currency: "eduCoins",
        itemData: { type: "shout_out", message: "Great Job!", uses: 3 },
        isActive: true,
        createdAt: new Date()
      }
    ];

    shopItems.forEach(item => {
      this.shopItems.set(item.id, item);
    });
  }

  private initializeLessonContent() {
    const lessonContents: LessonContent[] = [
      // Linear Equations Lessons
      {
        id: this.currentLessonContentId++,
        pathId: 1,
        topic: "Linear Equations",
        subject: "Mathematics",
        difficulty: 2,
        content: {
          title: "Introduction to Linear Equations",
          sections: [
            {
              type: "concept",
              title: "What is a Linear Equation?",
              content: "A linear equation is an equation where the highest power of the variable is 1. It forms a straight line when graphed.",
              examples: ["2x + 3 = 7", "y = 2x + 1", "3a - 5 = 16"]
            },
            {
              type: "practice",
              title: "Solving Linear Equations",
              problems: [
                {
                  question: "Solve for x: 2x + 5 = 13",
                  options: ["x = 4", "x = 6", "x = 8", "x = 9"],
                  correct: 0,
                  explanation: "Subtract 5 from both sides: 2x = 8, then divide by 2: x = 4"
                },
                {
                  question: "Solve for y: 3y - 7 = 14",
                  options: ["y = 5", "y = 7", "y = 9", "y = 11"],
                  correct: 1,
                  explanation: "Add 7 to both sides: 3y = 21, then divide by 3: y = 7"
                }
              ]
            }
          ]
        },
        adaptiveElements: {
          hints: ["Remember to perform the same operation on both sides", "Work backwards from the answer"],
          scaffolding: ["Use visual models", "Break into smaller steps"],
          extensions: ["Try multi-step equations", "Explore graphing"]
        },
        estimatedDuration: 20,
        requiredLevel: 2,
        createdAt: new Date()
      },
      // Photosynthesis Lessons
      {
        id: this.currentLessonContentId++,
        pathId: 2,
        topic: "Photosynthesis",
        subject: "Science",
        difficulty: 1,
        content: {
          title: "How Plants Make Food",
          sections: [
            {
              type: "concept",
              title: "What is Photosynthesis?",
              content: "Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to create glucose and oxygen.",
              interactive: {
                type: "diagram",
                elements: ["sunlight", "water", "carbon dioxide", "glucose", "oxygen"]
              }
            },
            {
              type: "experiment",
              title: "Virtual Lab: Observing Photosynthesis",
              activity: {
                description: "Watch how changing light levels affects plant growth",
                variables: ["light intensity", "water amount", "CO2 level"],
                observations: ["leaf color", "growth rate", "oxygen production"]
              }
            }
          ]
        },
        adaptiveElements: {
          hints: ["Think about what plants need to survive", "Consider the green color of leaves"],
          scaffolding: ["Use animations", "Break down the chemical equation"],
          extensions: ["Explore different types of plants", "Learn about cellular respiration"]
        },
        estimatedDuration: 25,
        requiredLevel: 1,
        createdAt: new Date()
      },
      // Creative Writing Lessons
      {
        id: this.currentLessonContentId++,
        pathId: 3,
        topic: "Creative Writing",
        subject: "English",
        difficulty: 2,
        content: {
          title: "Building Compelling Stories",
          sections: [
            {
              type: "concept",
              title: "Story Elements",
              content: "Every great story has five key elements: character, setting, plot, conflict, and theme.",
              interactive: {
                type: "story_builder",
                prompts: ["Create your main character", "Choose a setting", "Design a conflict"]
              }
            },
            {
              type: "writing",
              title: "Writing Practice",
              prompts: [
                {
                  prompt: "Write a short paragraph describing your character in their setting",
                  word_limit: 100,
                  criteria: ["vivid description", "character traits", "setting details"]
                }
              ]
            }
          ]
        },
        adaptiveElements: {
          hints: ["Show, don't tell", "Use sensory details", "Consider your character's motivation"],
          scaffolding: ["Provide sentence starters", "Use graphic organizers"],
          extensions: ["Write dialogue", "Develop subplots", "Explore different genres"]
        },
        estimatedDuration: 30,
        requiredLevel: 2,
        createdAt: new Date()
      }
    ];

    lessonContents.forEach(content => {
      this.lessonContents.set(content.id, content);
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async updateLastLogin(id: number): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.lastLoginAt = new Date();
      this.users.set(id, user);
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id,
      profileImageUrl: null,
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      gradeLevel: insertUser.gradeLevel || null,
      parentId: insertUser.parentId || null,
      teachingSubjects: insertUser.teachingSubjects ?? null,
      assignedGrades: insertUser.assignedGrades ?? null
    };
    this.users.set(id, user);
    return user;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  // Learning Path methods
  async getLearningPathsByStudent(studentId: number): Promise<LearningPath[]> {
    return Array.from(this.learningPaths.values()).filter(path => path.studentId === studentId);
  }

  async createLearningPath(insertPath: InsertLearningPath): Promise<LearningPath> {
    const id = this.currentLearningPathId++;
    const path: LearningPath = {
      ...insertPath,
      id,
      progress: 0,
      isActive: true,
      createdAt: new Date(),
      description: insertPath.description || null
    };
    this.learningPaths.set(id, path);
    return path;
  }

  async updateLearningPathProgress(id: number, progress: number): Promise<LearningPath> {
    const path = this.learningPaths.get(id);
    if (!path) throw new Error("Learning path not found");
    
    const updatedPath = { ...path, progress };
    this.learningPaths.set(id, updatedPath);
    return updatedPath;
  }

  // Assignment methods
  async getAssignmentsByStudent(studentId: number): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => assignment.studentId === studentId);
  }

  async getAssignmentsByTeacher(teacherId: number): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => assignment.teacherId === teacherId);
  }

  async getAssignmentsByClass(classId: number): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => assignment.classId === classId);
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const id = this.currentAssignmentId++;
    const assignment: Assignment = {
      ...insertAssignment,
      id,
      status: "pending",
      grade: null,
      feedback: null,
      createdAt: new Date(),
      studentId: insertAssignment.studentId || null,
      description: insertAssignment.description || null,
      classId: insertAssignment.classId || null
    };
    this.assignments.set(id, assignment);
    return assignment;
  }

  async updateAssignmentGrade(id: number, grade: number, feedback?: string): Promise<Assignment> {
    const assignment = this.assignments.get(id);
    if (!assignment) throw new Error("Assignment not found");
    
    const updatedAssignment = { ...assignment, grade, feedback: feedback || null, status: "graded" };
    this.assignments.set(id, updatedAssignment);
    return updatedAssignment;
  }

  // Achievement methods
  async getAchievementsByStudent(studentId: number): Promise<Achievement[]> {
    return Array.from(this.achievements.values()).filter(achievement => achievement.studentId === studentId);
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const id = this.currentAchievementId++;
    const achievement: Achievement = {
      ...insertAchievement,
      id,
      earnedAt: new Date(),
      description: insertAchievement.description || null
    };
    this.achievements.set(id, achievement);
    return achievement;
  }

  // Wellness methods
  async getWellnessCheckinsByStudent(studentId: number): Promise<WellnessCheckin[]> {
    return Array.from(this.wellnessCheckins.values())
      .filter(checkin => checkin.studentId === studentId)
      .sort((a, b) => {
        const aDate = a.checkinDate || new Date(0);
        const bDate = b.checkinDate || new Date(0);
        return bDate.getTime() - aDate.getTime();
      });
  }

  async createWellnessCheckin(insertCheckin: InsertWellnessCheckin): Promise<WellnessCheckin> {
    const id = this.currentWellnessId++;
    const checkin: WellnessCheckin = {
      ...insertCheckin,
      id,
      checkinDate: new Date(),
      stressLevel: insertCheckin.stressLevel || null,
      notes: insertCheckin.notes || null
    };
    this.wellnessCheckins.set(id, checkin);
    return checkin;
  }

  async getLatestWellnessCheckin(studentId: number): Promise<WellnessCheckin | undefined> {
    const checkins = await this.getWellnessCheckinsByStudent(studentId);
    return checkins[0];
  }

  // Class methods
  async getClassesByTeacher(teacherId: number): Promise<Class[]> {
    return Array.from(this.classes.values()).filter(cls => cls.teacherId === teacherId);
  }

  async getClassesByStudent(studentId: number): Promise<Class[]> {
    return Array.from(this.classes.values()).filter(cls => 
      cls.students && cls.students.includes(studentId)
    );
  }

  async createClass(insertClass: InsertClass): Promise<Class> {
    const id = this.currentClassId++;
    const classData: Class = {
      ...insertClass,
      id,
      students: [],
      createdAt: new Date(),
      schedule: insertClass.schedule || null,
      isActive: insertClass.isActive !== undefined ? insertClass.isActive : true,
      maxStudents: insertClass.maxStudents !== undefined ? insertClass.maxStudents : 30
    };
    this.classes.set(id, classData);
    return classData;
  }

  async addStudentToClass(classId: number, studentId: number): Promise<Class> {
    const classData = this.classes.get(classId);
    if (!classData) throw new Error("Class not found");
    
    const updatedClass = { 
      ...classData, 
      students: [...(classData.students || []), studentId]
    };
    this.classes.set(classId, updatedClass);
    return updatedClass;
  }

  // Activity methods
  async getActivitiesByStudent(studentId: number, limit?: number): Promise<Activity[]> {
    const activities = Array.from(this.activities.values())
      .filter(activity => activity.studentId === studentId)
      .sort((a, b) => {
        const aDate = a.completedAt || new Date(0);
        const bDate = b.completedAt || new Date(0);
        return bDate.getTime() - aDate.getTime();
      });
    
    return limit ? activities.slice(0, limit) : activities;
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = this.currentActivityId++;
    const activity: Activity = {
      ...insertActivity,
      id,
      completedAt: new Date(),
      description: insertActivity.description || null,
      score: insertActivity.score || null,
      xpEarned: insertActivity.xpEarned || null
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Message methods
  async getMessagesByUser(userId: number): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.senderId === userId || message.receiverId === userId)
      .sort((a, b) => {
        const aDate = a.sentAt || new Date(0);
        const bDate = b.sentAt || new Date(0);
        return bDate.getTime() - aDate.getTime();
      });
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = this.currentMessageId++;
    const message: Message = {
      ...insertMessage,
      id,
      isRead: false,
      sentAt: new Date(),
      subject: insertMessage.subject || null,
      type: insertMessage.type || "message",
      classId: insertMessage.classId || null,
      receiverId: insertMessage.receiverId || null
    };
    this.messages.set(id, message);
    return message;
  }

  async markMessageAsRead(messageId: number): Promise<Message> {
    const message = this.messages.get(messageId);
    if (!message) throw new Error("Message not found");
    
    const updatedMessage = { ...message, isRead: true };
    this.messages.set(messageId, updatedMessage);
    return updatedMessage;
  }

  // New methods for expanded functionality
  async getMessagesByClass(classId: number): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.classId === classId)
      .sort((a, b) => {
        const aDate = a.sentAt || new Date(0);
        const bDate = b.sentAt || new Date(0);
        return bDate.getTime() - aDate.getTime();
      });
  }

  async createAnnouncement(classId: number, senderId: number, content: string): Promise<Message> {
    const id = this.currentMessageId++;
    const message: Message = {
      id,
      senderId,
      receiverId: null,
      classId,
      subject: null,
      content,
      type: "announcement",
      isRead: false,
      sentAt: new Date()
    };
    this.messages.set(id, message);
    return message;
  }

  async getAiInteractionsByStudent(studentId: number): Promise<AiInteraction[]> {
    return Array.from(this.aiInteractions.values())
      .filter(interaction => interaction.studentId === studentId)
      .sort((a, b) => {
        const aDate = a.createdAt || new Date(0);
        const bDate = b.createdAt || new Date(0);
        return bDate.getTime() - aDate.getTime();
      });
  }

  async createAiInteraction(insertInteraction: InsertAiInteraction): Promise<AiInteraction> {
    const id = this.currentAiInteractionId++;
    const interaction: AiInteraction = {
      ...insertInteraction,
      id,
      createdAt: new Date(),
      subject: insertInteraction.subject || null
    };
    this.aiInteractions.set(id, interaction);
    return interaction;
  }

  async getGeneratedContentByTeacher(teacherId: number): Promise<GeneratedContent[]> {
    return Array.from(this.generatedContent.values())
      .filter(content => content.teacherId === teacherId)
      .sort((a, b) => {
        const aDate = a.createdAt || new Date(0);
        const bDate = b.createdAt || new Date(0);
        return bDate.getTime() - aDate.getTime();
      });
  }

  async createGeneratedContent(insertContent: InsertGeneratedContent): Promise<GeneratedContent> {
    const id = this.currentGeneratedContentId++;
    const content: GeneratedContent = {
      ...insertContent,
      id,
      createdAt: new Date()
    };
    this.generatedContent.set(id, content);
    return content;
  }

  async enrollStudentInClass(classId: number, studentId: number): Promise<ClassEnrollment> {
    const id = this.currentClassEnrollmentId++;
    const enrollment: ClassEnrollment = {
      id,
      classId,
      studentId,
      enrolledAt: new Date()
    };
    this.classEnrollments.set(id, enrollment);
    
    // Also update the class's students array
    const classData = this.classes.get(classId);
    if (classData) {
      const updatedClass = {
        ...classData,
        students: [...(classData.students || []), studentId]
      };
      this.classes.set(classId, updatedClass);
    }
    
    return enrollment;
  }

  async getStudentsByClass(classId: number): Promise<User[]> {
    const enrollments = Array.from(this.classEnrollments.values())
      .filter(enrollment => enrollment.classId === classId);
    
    return enrollments.map(enrollment => this.users.get(enrollment.studentId))
      .filter((user): user is User => user !== undefined);
  }

  async getClassByCode(classCode: string): Promise<Class | undefined> {
    return Array.from(this.classes.values())
      .find(classData => classData.classCode === classCode);
  }

  // Gamification methods
  async getUserCurrency(userId: number): Promise<UserCurrency | undefined> {
    return Array.from(this.userCurrencies.values()).find(currency => currency.userId === userId);
  }

  async updateUserCurrency(userId: number, updates: Partial<UserCurrency>): Promise<UserCurrency> {
    let currency = await this.getUserCurrency(userId);
    if (!currency) {
      currency = {
        id: this.currentUserCurrencyId++,
        userId,
        eduCoins: 0,
        gems: 0,
        streak: 0,
        hearts: 5,
        level: 1,
        xp: 0,
        totalXp: 0,
        updatedAt: new Date()
      };
    }

    const updatedCurrency = { ...currency, ...updates, updatedAt: new Date() };
    this.userCurrencies.set(updatedCurrency.id, updatedCurrency);
    return updatedCurrency;
  }

  async awardEduCoins(userId: number, amount: number, source: string): Promise<UserCurrency> {
    const currency = await this.getUserCurrency(userId);
    const currentCoins = currency?.eduCoins || 0;
    return this.updateUserCurrency(userId, { eduCoins: currentCoins + amount });
  }

  async spendCurrency(userId: number, amount: number, currency: 'eduCoins' | 'gems'): Promise<UserCurrency> {
    const userCurrency = await this.getUserCurrency(userId);
    if (!userCurrency) throw new Error("User currency not found");

    const currentAmount = userCurrency[currency];
    if (currentAmount < amount) throw new Error("Insufficient funds");

    return this.updateUserCurrency(userId, { [currency]: currentAmount - amount });
  }

  async getShopItems(category?: string): Promise<ShopItem[]> {
    const items = Array.from(this.shopItems.values()).filter(item => item.isActive);
    return category ? items.filter(item => item.category === category) : items;
  }

  async getUserInventory(userId: number): Promise<UserInventory[]> {
    return Array.from(this.userInventories.values()).filter(item => item.userId === userId);
  }

  async purchaseItem(userId: number, shopItemId: number): Promise<UserInventory> {
    const item = this.shopItems.get(shopItemId);
    if (!item) throw new Error("Item not found");

    await this.spendCurrency(userId, item.price, item.currency as 'eduCoins' | 'gems');

    const inventory: UserInventory = {
      id: this.currentUserInventoryId++,
      userId,
      shopItemId,
      purchasedAt: new Date(),
      isActive: true,
      expiresAt: null
    };

    this.userInventories.set(inventory.id, inventory);
    return inventory;
  }

  async getUserAvatar(userId: number): Promise<UserAvatar | undefined> {
    return Array.from(this.userAvatars.values()).find(avatar => avatar.userId === userId);
  }

  async updateUserAvatar(userId: number, avatarData: any): Promise<UserAvatar> {
    let avatar = await this.getUserAvatar(userId);
    if (!avatar) {
      avatar = {
        id: this.currentUserAvatarId++,
        userId,
        avatarData: {},
        updatedAt: new Date()
      };
    }

    avatar.avatarData = avatarData;
    avatar.updatedAt = new Date();
    this.userAvatars.set(avatar.id, avatar);
    return avatar;
  }

  async getLessonContent(pathId: number, topic: string): Promise<LessonContent | undefined> {
    return Array.from(this.lessonContents.values()).find(
      content => content.pathId === pathId && content.topic.toLowerCase().includes(topic.toLowerCase())
    );
  }

  async createLessonContent(insertContent: InsertLessonContent): Promise<LessonContent> {
    const content: LessonContent = {
      id: this.currentLessonContentId++,
      ...insertContent,
      createdAt: new Date()
    };
    this.lessonContents.set(content.id, content);
    return content;
  }

  async getTopicSpecificLessons(subject: string, topic: string): Promise<LessonContent[]> {
    return Array.from(this.lessonContents.values()).filter(
      content => content.subject === subject && content.topic.toLowerCase().includes(topic.toLowerCase())
    );
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return user;
  }

  async updateLastLogin(id: number): Promise<void> {
    await db
      .update(users)
      .set({ lastLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, id));
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  // Learning Path methods
  async getLearningPathsByStudent(studentId: number): Promise<LearningPath[]> {
    return await db.select().from(learningPaths).where(eq(learningPaths.studentId, studentId));
  }

  async createLearningPath(insertPath: InsertLearningPath): Promise<LearningPath> {
    const [path] = await db
      .insert(learningPaths)
      .values({
        ...insertPath,
        progress: 0,
        isActive: true,
        createdAt: new Date()
      })
      .returning();
    return path;
  }

  async updateLearningPathProgress(id: number, progress: number): Promise<LearningPath> {
    const [path] = await db
      .update(learningPaths)
      .set({ progress })
      .where(eq(learningPaths.id, id))
      .returning();
    return path;
  }

  // Assignment methods
  async getAssignmentsByStudent(studentId: number): Promise<Assignment[]> {
    return await db.select().from(assignments).where(eq(assignments.studentId, studentId));
  }

  async getAssignmentsByTeacher(teacherId: number): Promise<Assignment[]> {
    return await db.select().from(assignments).where(eq(assignments.teacherId, teacherId));
  }

  async getAssignmentsByClass(classId: number): Promise<Assignment[]> {
    return await db.select().from(assignments).where(eq(assignments.classId, classId));
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const [assignment] = await db
      .insert(assignments)
      .values({
        ...insertAssignment,
        status: "pending",
        grade: null,
        feedback: null,
        createdAt: new Date()
      })
      .returning();
    return assignment;
  }

  async updateAssignmentGrade(id: number, grade: number, feedback?: string): Promise<Assignment> {
    const [assignment] = await db
      .update(assignments)
      .set({ grade, feedback: feedback || null, status: "graded" })
      .where(eq(assignments.id, id))
      .returning();
    return assignment;
  }

  // Achievement methods
  async getAchievementsByStudent(studentId: number): Promise<Achievement[]> {
    return await db.select().from(achievements).where(eq(achievements.studentId, studentId));
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db
      .insert(achievements)
      .values({
        ...insertAchievement,
        earnedAt: new Date()
      })
      .returning();
    return achievement;
  }

  // Wellness methods
  async getWellnessCheckinsByStudent(studentId: number): Promise<WellnessCheckin[]> {
    return await db.select().from(wellnessCheckins).where(eq(wellnessCheckins.studentId, studentId));
  }

  async createWellnessCheckin(insertCheckin: InsertWellnessCheckin): Promise<WellnessCheckin> {
    const [checkin] = await db
      .insert(wellnessCheckins)
      .values({
        ...insertCheckin,
        checkinDate: new Date()
      })
      .returning();
    return checkin;
  }

  async getLatestWellnessCheckin(studentId: number): Promise<WellnessCheckin | undefined> {
    const checkins = await this.getWellnessCheckinsByStudent(studentId);
    return checkins.sort((a, b) => new Date(b.checkinDate || 0).getTime() - new Date(a.checkinDate || 0).getTime())[0];
  }

  // Class methods
  async getClassesByTeacher(teacherId: number): Promise<Class[]> {
    return await db.select().from(classes).where(eq(classes.teacherId, teacherId));
  }

  async getClassesByStudent(studentId: number): Promise<Class[]> {
    // This would need a more complex query with JSON operations for the students array
    const allClasses = await db.select().from(classes);
    return allClasses.filter(cls => cls.students && cls.students.includes(studentId));
  }

  async createClass(insertClass: InsertClass): Promise<Class> {
    const [classData] = await db
      .insert(classes)
      .values({
        ...insertClass,
        students: [],
        createdAt: new Date()
      })
      .returning();
    return classData;
  }

  async addStudentToClass(classId: number, studentId: number): Promise<Class> {
    const classData = await db.select().from(classes).where(eq(classes.id, classId));
    if (!classData[0]) throw new Error("Class not found");
    
    const currentStudents = classData[0].students || [];
    const [updatedClass] = await db
      .update(classes)
      .set({ students: [...currentStudents, studentId] })
      .where(eq(classes.id, classId))
      .returning();
    return updatedClass;
  }

  // Activity methods
  async getActivitiesByStudent(studentId: number, limit?: number): Promise<Activity[]> {
    const results = await db.select().from(activities).where(eq(activities.studentId, studentId));
    const sorted = results.sort((a, b) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime());
    return limit ? sorted.slice(0, limit) : sorted;
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const [activity] = await db
      .insert(activities)
      .values({
        ...insertActivity,
        completedAt: new Date()
      })
      .returning();
    return activity;
  }

  // Message methods
  async getMessagesByUser(userId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.senderId, userId));
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values({
        ...insertMessage,
        isRead: false,
        sentAt: new Date()
      })
      .returning();
    return message;
  }

  async markMessageAsRead(messageId: number): Promise<Message> {
    const [message] = await db
      .update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, messageId))
      .returning();
    return message;
  }

  // New methods for expanded functionality
  async getMessagesByClass(classId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.classId, classId));
  }

  async createAnnouncement(classId: number, senderId: number, content: string): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values({
        senderId,
        receiverId: null,
        classId,
        subject: null,
        content,
        type: "announcement",
        isRead: false,
        sentAt: new Date()
      })
      .returning();
    return message;
  }

  async getAiInteractionsByStudent(studentId: number): Promise<AiInteraction[]> {
    return await db.select().from(aiInteractions).where(eq(aiInteractions.studentId, studentId));
  }

  async createAiInteraction(insertInteraction: InsertAiInteraction): Promise<AiInteraction> {
    const [interaction] = await db
      .insert(aiInteractions)
      .values({
        ...insertInteraction,
        createdAt: new Date()
      })
      .returning();
    return interaction;
  }

  async getGeneratedContentByTeacher(teacherId: number): Promise<GeneratedContent[]> {
    return await db.select().from(generatedContent).where(eq(generatedContent.teacherId, teacherId));
  }

  async createGeneratedContent(insertContent: InsertGeneratedContent): Promise<GeneratedContent> {
    const [content] = await db
      .insert(generatedContent)
      .values({
        ...insertContent,
        createdAt: new Date()
      })
      .returning();
    return content;
  }

  async enrollStudentInClass(classId: number, studentId: number): Promise<ClassEnrollment> {
    const [enrollment] = await db
      .insert(classEnrollments)
      .values({
        classId,
        studentId,
        enrolledAt: new Date()
      })
      .returning();
    return enrollment;
  }

  async getStudentsByClass(classId: number): Promise<User[]> {
    const enrollments = await db
      .select({ user: users })
      .from(classEnrollments)
      .innerJoin(users, eq(classEnrollments.studentId, users.id))
      .where(eq(classEnrollments.classId, classId));
    
    return enrollments.map(e => e.user);
  }

  async getClassByCode(classCode: string): Promise<Class | undefined> {
    const [classData] = await db.select().from(classes).where(eq(classes.classCode, classCode));
    return classData || undefined;
  }
}

export const storage = new DatabaseStorage();