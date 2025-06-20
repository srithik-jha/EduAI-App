import { 
  User, InsertUser, 
  LearningPath, InsertLearningPath,
  Assignment, InsertAssignment,
  Achievement, InsertAchievement,
  WellnessCheckin, InsertWellnessCheckin,
  Class, InsertClass,
  Activity, InsertActivity,
  Message, InsertMessage
} from "../shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;
  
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
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(messageId: number): Promise<Message>;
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

  private currentUserId = 1;
  private currentLearningPathId = 1;
  private currentAssignmentId = 1;
  private currentAchievementId = 1;
  private currentWellnessId = 1;
  private currentClassId = 1;
  private currentActivityId = 1;
  private currentMessageId = 1;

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
      firstName: "Alex",
      lastName: "Johnson",
      gradeLevel: "10",
      parentId: null,
      createdAt: new Date()
    };

    const teacher: User = {
      id: this.currentUserId++,
      username: "teacher1",
      password: "password123",
      email: "teacher@school.edu",
      role: "teacher",
      firstName: "Sarah",
      lastName: "Davis",
      gradeLevel: null,
      parentId: null,
      createdAt: new Date()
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
      createdAt: new Date()
    };

    this.users.set(student.id, student);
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

    this.learningPaths.set(mathPath.id, mathPath);
    this.learningPaths.set(sciencePath.id, sciencePath);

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
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      gradeLevel: insertUser.gradeLevel || null,
      parentId: insertUser.parentId || null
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
      schedule: insertClass.schedule || null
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
      subject: insertMessage.subject || null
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
}

export const storage = new MemStorage();