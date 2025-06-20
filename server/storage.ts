import { 
  users, learningPaths, assignments, achievements, wellnessCheckins, 
  classes, activities, messages,
  type User, type InsertUser, type LearningPath, type InsertLearningPath,
  type Assignment, type InsertAssignment, type Achievement, type InsertAchievement,
  type WellnessCheckin, type InsertWellnessCheckin, type Class, type InsertClass,
  type Activity, type InsertActivity, type Message, type InsertMessage
} from "@shared/schema";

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
  private users: Map<number, User>;
  private learningPaths: Map<number, LearningPath>;
  private assignments: Map<number, Assignment>;
  private achievements: Map<number, Achievement>;
  private wellnessCheckins: Map<number, WellnessCheckin>;
  private classes: Map<number, Class>;
  private activities: Map<number, Activity>;
  private messages: Map<number, Message>;
  
  private currentUserId: number;
  private currentLearningPathId: number;
  private currentAssignmentId: number;
  private currentAchievementId: number;
  private currentWellnessId: number;
  private currentClassId: number;
  private currentActivityId: number;
  private currentMessageId: number;

  constructor() {
    this.users = new Map();
    this.learningPaths = new Map();
    this.assignments = new Map();
    this.achievements = new Map();
    this.wellnessCheckins = new Map();
    this.classes = new Map();
    this.activities = new Map();
    this.messages = new Map();
    
    this.currentUserId = 1;
    this.currentLearningPathId = 1;
    this.currentAssignmentId = 1;
    this.currentAchievementId = 1;
    this.currentWellnessId = 1;
    this.currentClassId = 1;
    this.currentActivityId = 1;
    this.currentMessageId = 1;
    
    this.initializeData();
  }

  private initializeData() {
    // Create sample users
    const student: User = {
      id: this.currentUserId++,
      username: "alex_student",
      password: "password123",
      email: "alex@student.edu",
      role: "student",
      firstName: "Alex",
      lastName: "Thompson",
      gradeLevel: "9",
      parentId: null,
      createdAt: new Date(),
    };
    this.users.set(student.id, student);

    const teacher: User = {
      id: this.currentUserId++,
      username: "ms_johnson",
      password: "password123",
      email: "johnson@school.edu",
      role: "teacher",
      firstName: "Jennifer",
      lastName: "Johnson",
      gradeLevel: null,
      parentId: null,
      createdAt: new Date(),
    };
    this.users.set(teacher.id, teacher);

    const parent: User = {
      id: this.currentUserId++,
      username: "sarah_parent",
      password: "password123",
      email: "sarah@parent.com",
      role: "parent",
      firstName: "Sarah",
      lastName: "Thompson",
      gradeLevel: null,
      parentId: null,
      createdAt: new Date(),
    };
    this.users.set(parent.id, parent);

    // Create sample learning paths
    const mathPath: LearningPath = {
      id: this.currentLearningPathId++,
      studentId: student.id,
      subject: "Mathematics",
      title: "Algebra Fundamentals",
      description: "Master linear equations and graphing",
      progress: 75,
      totalLessons: 20,
      isActive: true,
      createdAt: new Date(),
    };
    this.learningPaths.set(mathPath.id, mathPath);

    const sciencePath: LearningPath = {
      id: this.currentLearningPathId++,
      studentId: student.id,
      subject: "Science",
      title: "Cell Biology",
      description: "Explore cellular structures and functions",
      progress: 40,
      totalLessons: 15,
      isActive: true,
      createdAt: new Date(),
    };
    this.learningPaths.set(sciencePath.id, sciencePath);

    // Create sample assignments
    const mathAssignment: Assignment = {
      id: this.currentAssignmentId++,
      teacherId: teacher.id,
      studentId: student.id,
      classId: null,
      title: "Math Homework #5",
      description: "Complete exercises on linear equations",
      subject: "Algebra",
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      status: "pending",
      grade: null,
      feedback: null,
      createdAt: new Date(),
    };
    this.assignments.set(mathAssignment.id, mathAssignment);

    const scienceAssignment: Assignment = {
      id: this.currentAssignmentId++,
      teacherId: teacher.id,
      studentId: student.id,
      classId: null,
      title: "Science Lab Report",
      description: "Write a report on cell structure observation",
      subject: "Biology",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // In 3 days
      status: "pending",
      grade: null,
      feedback: null,
      createdAt: new Date(),
    };
    this.assignments.set(scienceAssignment.id, scienceAssignment);

    // Create sample achievements
    const mathAchievement: Achievement = {
      id: this.currentAchievementId++,
      studentId: student.id,
      title: "Math Master",
      description: "Completed 10 algebra problems",
      badgeType: "star",
      earnedAt: new Date(),
    };
    this.achievements.set(mathAchievement.id, mathAchievement);

    // Create sample wellness checkin
    const wellnessCheckin: WellnessCheckin = {
      id: this.currentWellnessId++,
      studentId: student.id,
      mood: "good",
      stressLevel: 2,
      notes: "Feeling confident about math today",
      checkinDate: new Date(),
    };
    this.wellnessCheckins.set(wellnessCheckin.id, wellnessCheckin);

    // Create sample activities
    const activity1: Activity = {
      id: this.currentActivityId++,
      studentId: student.id,
      type: "assignment",
      title: "Completed Math Assignment #5",
      description: "Algebra - Linear Equations",
      score: 95,
      xpEarned: 50,
      completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    };
    this.activities.set(activity1.id, activity1);

    const activity2: Activity = {
      id: this.currentActivityId++,
      studentId: student.id,
      type: "game",
      title: "Played Science Hangman",
      description: "Cell Biology Terms",
      score: null,
      xpEarned: 25,
      completedAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    };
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
      createdAt: new Date() 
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
    };
    this.assignments.set(id, assignment);
    return assignment;
  }

  async updateAssignmentGrade(id: number, grade: number, feedback?: string): Promise<Assignment> {
    const assignment = this.assignments.get(id);
    if (!assignment) throw new Error("Assignment not found");
    
    const updatedAssignment = { ...assignment, grade, feedback, status: "graded" as const };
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
    };
    this.achievements.set(id, achievement);
    return achievement;
  }

  // Wellness methods
  async getWellnessCheckinsByStudent(studentId: number): Promise<WellnessCheckin[]> {
    return Array.from(this.wellnessCheckins.values()).filter(checkin => checkin.studentId === studentId);
  }

  async createWellnessCheckin(insertCheckin: InsertWellnessCheckin): Promise<WellnessCheckin> {
    const id = this.currentWellnessId++;
    const checkin: WellnessCheckin = {
      ...insertCheckin,
      id,
      checkinDate: new Date(),
    };
    this.wellnessCheckins.set(id, checkin);
    return checkin;
  }

  async getLatestWellnessCheckin(studentId: number): Promise<WellnessCheckin | undefined> {
    const checkins = await this.getWellnessCheckinsByStudent(studentId);
    return checkins.sort((a, b) => b.checkinDate.getTime() - a.checkinDate.getTime())[0];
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
      students: insertClass.students || [],
      createdAt: new Date(),
    };
    this.classes.set(id, classData);
    return classData;
  }

  async addStudentToClass(classId: number, studentId: number): Promise<Class> {
    const classData = this.classes.get(classId);
    if (!classData) throw new Error("Class not found");
    
    const students = classData.students || [];
    if (!students.includes(studentId)) {
      students.push(studentId);
    }
    
    const updatedClass = { ...classData, students };
    this.classes.set(classId, updatedClass);
    return updatedClass;
  }

  // Activity methods
  async getActivitiesByStudent(studentId: number, limit?: number): Promise<Activity[]> {
    const activities = Array.from(this.activities.values())
      .filter(activity => activity.studentId === studentId)
      .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
    
    return limit ? activities.slice(0, limit) : activities;
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = this.currentActivityId++;
    const activity: Activity = {
      ...insertActivity,
      id,
      completedAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Message methods
  async getMessagesByUser(userId: number): Promise<Message[]> {
    return Array.from(this.messages.values()).filter(message => 
      message.senderId === userId || message.receiverId === userId
    );
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = this.currentMessageId++;
    const message: Message = {
      ...insertMessage,
      id,
      isRead: false,
      sentAt: new Date(),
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
