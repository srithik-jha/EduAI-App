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
      gradeLevel: "10th Grade",
      parentId: null,
      profileImageUrl: null,
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      teachingSubjects: null,
      assignedGrades: null,
      department: null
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
      profileImageUrl: null,
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      teachingSubjects: ["Mathematics", "Physics"],
      assignedGrades: ["9th Grade", "10th Grade", "11th Grade"],
      department: "Mathematics Department"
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
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      teachingSubjects: null,
      assignedGrades: null,
      department: null
    };

    // Add more sample students with realistic names
    const students = [
      {
        id: this.currentUserId++,
        username: "emma_wilson",
        password: "password123",
        email: "emma.wilson@school.edu",
        role: "student",
        firstName: "Emma",
        lastName: "Wilson",
        gradeLevel: "9th Grade",
        parentId: null,
        profileImageUrl: null,
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        teachingSubjects: null,
        assignedGrades: null,
        department: null
      },
      {
        id: this.currentUserId++,
        username: "james_chen",
        password: "password123",
        email: "james.chen@school.edu", 
        role: "student",
        firstName: "James",
        lastName: "Chen",
        gradeLevel: "10th Grade",
        parentId: null,
        profileImageUrl: null,
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        teachingSubjects: null,
        assignedGrades: null,
        department: null
      },
      {
        id: this.currentUserId++,
        username: "sophia_martinez",
        password: "password123",
        email: "sophia.martinez@school.edu",
        role: "student", 
        firstName: "Sophia",
        lastName: "Martinez",
        gradeLevel: "11th Grade",
        parentId: null,
        profileImageUrl: null,
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        teachingSubjects: null,
        assignedGrades: null,
        department: null
      },
      {
        id: this.currentUserId++,
        username: "liam_anderson",
        password: "password123",
        email: "liam.anderson@school.edu",
        role: "student",
        firstName: "Liam", 
        lastName: "Anderson",
        gradeLevel: "9th Grade",
        parentId: null,
        profileImageUrl: null,
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        teachingSubjects: null,
        assignedGrades: null,
        department: null
      }
    ];

    // Add more teachers
    const teachers = [
      {
        id: this.currentUserId++,
        username: "dr_roberts",
        password: "password123",
        email: "d.roberts@school.edu",
        role: "teacher",
        firstName: "David",
        lastName: "Roberts",
        gradeLevel: null,
        parentId: null,
        profileImageUrl: null,
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        teachingSubjects: ["Biology", "Chemistry"],
        assignedGrades: ["9th Grade", "10th Grade"],
        department: "Science Department"
      },
      {
        id: this.currentUserId++,
        username: "ms_garcia",
        password: "password123",
        email: "m.garcia@school.edu",
        role: "teacher",
        firstName: "Maria",
        lastName: "Garcia",
        gradeLevel: null,
        parentId: null,
        profileImageUrl: null,
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        teachingSubjects: ["English", "History"],
        assignedGrades: ["9th Grade", "10th Grade", "11th Grade"],
        department: "Humanities Department"
      }
    ];

    this.users.set(student.id, student);
    this.users.set(teacher.id, teacher);
    this.users.set(parent.id, parent);
    
    // Add all sample students and teachers
    students.forEach(s => this.users.set(s.id, s as User));
    teachers.forEach(t => this.users.set(t.id, t as User));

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
        teachingSubjects: insertUser.teachingSubjects || null,
        assignedGrades: insertUser.assignedGrades || null,
        department: insertUser.department || null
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