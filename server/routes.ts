import type { Express } from "express";
import { createServer, type Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";
import { storage } from "./storage";
import { db } from "./db";
import bcrypt from "bcrypt";
import { 
  insertWellnessCheckinSchema, 
  insertActivitySchema, 
  insertMessageSchema, 
  insertLearningPathSchema,
  insertAssignmentSchema,
  insertUserSchema,
  insertAiInteractionSchema,
  insertGeneratedContentSchema,
  insertClassSchema,
  type User,
  type InsertAssignment
} from "@shared/schema";
import { generateParentResource, generateLearningResources, generateWellnessContent, generateArticle, generateAssignment, generateAIResponse, generateDailyChallenge } from "./ai-service";
import { aiGradingService, type GradingResult, type StudentProfile, type TeacherFeedback } from "./ai-grading-service";
import { registerAgentAPIs } from "./agents/agent-apis";
import multer from "multer";
import { checkPlagiarismWithCopyleaks } from "./ai-grading-service";
import axios from "axios";
import { generateLessonVideo, generateEducationalVideo } from "./ai-service";
import authRoutes, { authenticateToken } from './routes/auth';

export async function registerRoutes(app: Express): Promise<{ httpServer: HttpServer; io: SocketServer }> {
  // Register Agentic AI APIs
  registerAgentAPIs(app);

  // Configure multer for file uploads
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype === "application/pdf") {
        cb(null, true);
      } else {
        cb(new Error("Only PDF files are allowed"));
      }
    },
  });
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const { childUsername } = req.body;

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ error: "User with this email already exists" });
      }

      const existingUsername = await storage.getUserByUsername(userData.username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username is already taken" });
      }

      // Validate role
      if (!["student", "teacher", "parent"].includes(userData.role)) {
        return res.status(400).json({ error: "Invalid role. Must be student, teacher, or parent" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);

      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });

      // If parent and childUsername provided, attempt to link
      if (user.role === "parent" && childUsername) {
        const student = await storage.getUserByUsername(childUsername);
        if (student && student.role === "student") {
          await storage.createStudentParentRelationship({
            studentId: student.id,
            parentId: user.id,
            relationshipType: "primary",
            isActive: true
          });
        } // else: ignore if not found or not student
      }

      // Remove password from response
      const { password, ...userResponse } = user;
      res.status(201).json({ user: userResponse });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      // Find user by username or email
      let user = await storage.getUserByUsername(username);
      if (!user) {
        user = await storage.getUserByEmail(username);
      }

      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Update last login
      await storage.updateLastLogin(user.id);

      // Remove password from response
      const { password: _, ...userResponse } = user;
      res.json({ user: userResponse });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // User routes
  app.get("/api/user/current", async (req, res) => {
    try {
      // For demo purposes, return the student user
      // In a real app, this would get the user from session/JWT
      const user = await storage.getUser(1); // Student user
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Remove password from response
      const { password: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Student routes
  app.get("/api/student/:id/dashboard", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);

      const [learningPaths, assignments, achievements, recentActivities] = await Promise.all([
        storage.getLearningPathsByStudent(studentId),
        storage.getAssignmentsByStudent(studentId),
        storage.getAchievementsByStudent(studentId),
        storage.getActivitiesByStudent(studentId, 10)
      ]);

      const latestWellness = await storage.getLatestWellnessCheckin(studentId);

      res.json({
        learningPaths,
        assignments: assignments.filter(a => a.status === "pending"),
        achievements: achievements.slice(-5), // Recent achievements
        recentActivities,
        wellness: latestWellness
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student dashboard" });
    }
  });

  app.post("/api/student/:id/wellness-checkin", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const checkinData = insertWellnessCheckinSchema.parse({
        ...req.body,
        studentId
      });

      const checkin = await storage.createWellnessCheckin(checkinData);
      res.json(checkin);
    } catch (error) {
      res.status(400).json({ message: "Failed to create wellness checkin" });
    }
  });

  app.post("/api/student/:id/activity", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const activityData = insertActivitySchema.parse({
        ...req.body,
        studentId
      });

      const activity = await storage.createActivity(activityData);
      res.json(activity);
    } catch (error) {
      res.status(400).json({ message: "Failed to create activity" });
    }
  });

  // Teacher routes
  app.get("/api/teacher/:id/dashboard", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.id);

      const [classes, assignments] = await Promise.all([
        storage.getClassesByTeacher(teacherId),
        storage.getAssignmentsByTeacher(teacherId)
      ]);

      // Instead, return an empty array or fetch from a real data source if available
      const studentsNeedingHelp: any[] = [];

      res.json({
        classes,
        assignments,
        studentsNeedingHelp,
        stats: {
          totalStudents: 127,
          activeClasses: classes.length,
          weeklyStats: {
            assignments: 12,
            feedback: 47,
            helped: 23
          }
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teacher dashboard" });
    }
  });

  // Teacher create announcement for their classes
  app.post("/api/teacher/:id/announcement", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.id);
      const { classIds, title, content } = req.body;

      if (!Array.isArray(classIds) || classIds.length === 0) {
        return res.status(400).json({ message: "classIds array is required" });
      }

      if (!title || !content) {
        return res.status(400).json({ message: "title and content are required" });
      }

      const results = [];
      for (const classId of classIds) {
        // Verify teacher owns this class
        const classes = await storage.getClassesByTeacher(teacherId);
        const classData = classes.find(c => c.id === classId);
        if (!classData) {
          continue; // Skip classes not owned by this teacher
        }

        const announcement = await storage.createAnnouncement(classId, teacherId, content);
        results.push(announcement);
      }

      res.json({ 
        success: true,
        message: `Announcement sent to ${results.length} class(es)`,
        announcements: results 
      });
    } catch (error) {
      console.error("Create announcement error:", error);
      res.status(500).json({ message: "Failed to create announcement" });
    }
  });

  app.post("/api/teacher/:teacherId/assignment", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.teacherId);
      const body: any = req.body;
      // If topic is present, use it as title (and as description if description is empty)
      let title = body.title || body.topic || "Assignment";
      let description = body.description || body.topic || "";
      const assignmentData: InsertAssignment = insertAssignmentSchema.parse({
        ...body,
        title,
        description,
        teacherId
      });

      // If description is not valid JSON with questions, auto-generate questions
      let shouldGenerate = true;
      if (assignmentData.description) {
        try {
          const parsed = JSON.parse(assignmentData.description);
          if (parsed && Array.isArray(parsed.questions)) {
            shouldGenerate = false;
          }
        } catch (e) {
          // Not JSON, will generate
        }
      }
      if (shouldGenerate) {
        // Use AI to generate questions
        const generated = await generateAssignment(
          assignmentData.title,
          assignmentData.subject,
          assignmentData.description || "",
          5 // default to 5 questions
        );
        assignmentData.description = JSON.stringify({
          ...generated,
          questions: generated.questions
        });
      }

      const assignment = await storage.createAssignment(assignmentData);
      res.status(201).json(assignment);
    } catch (error) {
      console.error("Create assignment error:", error);
      res.status(500).json({ error: "Failed to create assignment" });
    }
  });

  app.post("/api/ai/generate-content", async (req, res) => {
    try {
      const { type, subject, gradeLevel, topic, objectives, duration, teacherId } = req.body;

      // Generate comprehensive educational content
      const generatedContent = {
        lesson: {
          title: `${topic} - ${subject} (Grade ${gradeLevel})`,
          outline: [
            { 
              step: "Warm-up Activity", 
              duration: "5 min", 
              description: `Quick review of prerequisite concepts for ${topic}`,
              activities: ["Think-pair-share", "Quick quiz", "Discussion starter"]
            },
            { 
              step: "Introduction & Learning Objectives", 
              duration: "8 min", 
              description: `Introduce ${topic} and establish clear learning goals`,
              activities: ["Present objectives", "Connect to prior knowledge", "Preview key concepts"]
            },
            { 
              step: "Direct Instruction", 
              duration: "15 min", 
              description: `Detailed explanation of ${topic} with examples`,
              activities: ["Lecture with visuals", "Worked examples", "Real-world connections"]
            },
            { 
              step: "Guided Practice", 
              duration: "12 min", 
              description: `Students practice ${topic} with teacher support`,
              activities: ["Step-by-step problems", "Small group work", "Teacher modeling"]
            },
            { 
              step: "Independent Practice", 
              duration: "8 min", 
              description: `Students apply ${topic} concepts independently`,
              activities: ["Individual exercises", "Problem solving", "Creative application"]
            },
            { 
              step: "Assessment & Closure", 
              duration: "7 min", 
              description: `Check understanding and summarize key points`,
              activities: ["Exit ticket", "Quick assessment", "Lesson summary"]
            }
          ],
          materials: [
            "Interactive whiteboard/projector",
            `${topic} handouts and worksheets`,
            "Digital presentation slides",
            "Manipulatives (if applicable)",
            "Assessment rubric",
            "Technology tools (tablets/computers)"
          ],
          objectives: objectives?.split('\n').filter((obj: string) => obj.trim()) || [
            `Students will understand the fundamental concepts of ${topic}`,
            `Students will be able to apply ${topic} knowledge to solve problems`,
            `Students will demonstrate mastery through practice exercises`
          ],
          differentiation: [
            "Visual learners: Diagrams, charts, and graphic organizers",
            "Kinesthetic learners: Hands-on activities and movement",
            "Advanced students: Extension activities and complex problems",
            "Struggling students: Additional scaffolding and support materials"
          ],
          assessment: {
            formative: ["Think-pair-share responses", "Observation during guided practice", "Exit ticket"],
            summative: [`${topic} quiz`, "Project-based assessment", "Portfolio reflection"]
          }
        },
        assignment: {
          title: `${topic} Mastery Assignment`,
          instructions: `Complete the following exercises to demonstrate your understanding of ${topic}. Show all work and explain your reasoning.`,
          questions: [
            { 
              type: "multiple-choice", 
              question: `Which statement best describes ${topic}?`, 
              options: [
                `${topic} is primarily used for basic calculations`,
                `${topic} involves complex problem-solving strategies`,
                `${topic} applies theoretical concepts to practical situations`,
                `${topic} requires memorization of key formulas`
              ],
              correct: 2,
              explanation: `${topic} focuses on applying theoretical knowledge to real-world scenarios.`
            },
            { 
              type: "short-answer", 
              question: `Explain how ${topic} connects to previous concepts you've learned. Provide specific examples.`,
              points: 10,
              rubric: "Clear explanation (5 pts), Specific examples (3 pts), Connection to prior learning (2 pts)"
            },
            { 
              type: "problem-solving", 
              question: `Solve this ${topic} problem step by step and explain your reasoning at each stage.`,
              points: 15,
              rubric: "Correct solution (8 pts), Clear steps (4 pts), Logical reasoning (3 pts)"
            },
            {
              type: "application",
              question: `Create a real-world scenario where ${topic} would be essential. Describe the situation and explain how you would apply the concepts.`,
              points: 12,
              rubric: "Realistic scenario (4 pts), Accurate application (5 pts), Clear explanation (3 pts)"
            }
          ],
          totalPoints: 37,
          timeEstimate: "45-60 minutes",
          resources: [`Textbook Chapter on ${topic}`, "Class notes", "Online practice tools"],
          rubric: {
            excellent: "90-100% - Demonstrates mastery with clear explanations and accurate solutions",
            proficient: "80-89% - Shows good understanding with minor errors in application",
            developing: "70-79% - Basic understanding evident but needs improvement in explanation",
            beginning: "Below 70% - Limited understanding, requires additional support and practice"
          }
        },
        quiz: {
          title: `${topic} Quick Assessment`,
          timeLimit: "20 minutes",
          questions: [
            {
              type: "multiple-choice",
              question: `What is the primary purpose of ${topic}?`,
              options: ["Option A", "Option B", "Option C", "Option D"],
              correct: 0,
              points: 2
            },
            {
              type: "true-false",
              question: `${topic} can be applied in multiple subject areas.`,
              correct: true,
              points: 1
            },
            {
              type: "fill-blank",
              question: `The key principle of ${topic} is _______.`,
              answer: "application",
              points: 2
            },
            {
              type: "short-response",
              question: `Briefly explain one way ${topic} is used in everyday life.`,
              points: 5,
              rubric: "Clear example (3 pts), Accurate explanation (2 pts)"
            }
          ],
          totalPoints: 10,
          passingScore: 7
        },
        test: {
          title: `${topic} Comprehensive Examination`,
          sections: [
            {
              name: "Multiple Choice",
              questions: 15,
              points: 30,
              timeEstimate: "20 minutes"
            },
            {
              name: "Short Answer",
              questions: 5,
              points: 25,
              timeEstimate: "15 minutes"
            },
            {
              name: "Problem Solving",
              questions: 3,
              points: 30,
              timeEstimate: "20 minutes"
            },
            {
              name: "Essay/Application",
              questions: 1,
              points: 15,
              timeEstimate: "15 minutes"
            }
          ],
          totalPoints: 100,
          timeLimit: "70 minutes",
          materials: "Calculator permitted, formula sheet provided",
          gradingScale: {
            A: "90-100%",
            B: "80-89%", 
            C: "70-79%",
            D: "60-69%",
            F: "Below 60%"
          }
        }
      };

      // Save generated content to storage if teacherId provided
      if (teacherId) {
        await storage.createGeneratedContent({
          teacherId: parseInt(teacherId),
          type,
          title: (generatedContent as any)[type].title,
          subject,
          gradeLevel,
          content: (generatedContent as any)[type]
        });
      }

      res.json((generatedContent as any)[type]);
    } catch (error) {
      console.error("Content generation error:", error);
      res.status(500).json({ error: "Failed to generate content" });
    }
  });

  // AI Interaction tracking
  app.post("/api/ai/interaction", async (req, res) => {
    try {
      const { studentId, question } = req.body;

      // Get intelligent AI response using Google Gemini
      const response = await generateAIResponse(question);

      const interactionData = {
        studentId,
        question,
        response,
        subject: extractSubjectFromQuestion(question)
      };

      const interaction = await storage.createAiInteraction(interactionData);
      res.json({ answer: response, interaction });
    } catch (error) {
      console.error("AI interaction tracking error:", error);
      res.status(500).json({ error: "Failed to process AI interaction" });
    }
  });

  function extractSubjectFromQuestion(question: string): string | null {
    const lowerQuestion = question.toLowerCase();
    if (lowerQuestion.includes('math') || lowerQuestion.includes('algebra') || lowerQuestion.includes('geometry')) {
      return 'Mathematics';
    }
    if (lowerQuestion.includes('science') || lowerQuestion.includes('chemistry') || lowerQuestion.includes('physics')) {
      return 'Science';
    }
    if (lowerQuestion.includes('english') || lowerQuestion.includes('writing') || lowerQuestion.includes('literature')) {
      return 'English';
    }
    return null;
  }

  // Wellness check-ins
  app.get("/api/wellness/checkins", async (req, res) => {
    try {
      // Mock data for now - in production, fetch from database
      const checkins = [
        {
          id: 1,
          mood: "good",
          stressLevel: 2,
          energyLevel: 7,
          notes: "Feeling productive today!",
          checkinDate: new Date().toISOString()
        }
      ];

      res.json({
        success: true,
        checkins
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch wellness check-ins" 
      });
    }
  });

  app.post("/api/wellness/checkin", async (req, res) => {
    try {
      const { mood, stressLevel, energyLevel, notes } = req.body;
      
      // In production, save to database
      const checkin = {
        id: Date.now(),
        mood,
        stressLevel,
        energyLevel,
        notes,
        checkinDate: new Date().toISOString()
      };

      res.json({
        success: true,
        checkin
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to submit wellness check-in" 
      });
    }
  });

  // AI-generated parent resources
  app.get("/api/parent/resources/:topic", async (req, res) => {
    try {
      const { topic } = req.params;
      const resource = await generateParentResource(topic);
      res.json(resource);
    } catch (error) {
      console.error("Parent resource generation error:", error);
      res.status(500).json({ error: "Failed to generate parent resource" });
    }
  });

  // AI-generated learning resources
  app.get("/api/learning/resources/:subject", async (req, res) => {
    try {
      const { subject } = req.params;
      const { gradeLevel } = req.query;
      const resources = await generateLearningResources(subject, gradeLevel as string);
      res.json(resources);
    } catch (error) {
      console.error("Learning resource generation error:", error);
      res.status(500).json({ error: "Failed to generate learning resources" });
    }
  });

  // AI-generated wellness content
  app.get("/api/wellness/content/:type", async (req, res) => {
    try {
      const { type } = req.params;
      const content = await generateWellnessContent(type as 'activity' | 'tip' | 'resource');
      
      res.json({
        success: true,
        content
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to generate wellness content" 
      });
    }
  });

  // Student wellness dashboard data
  app.get("/api/student/:id/wellness", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const checkins = await storage.getWellnessCheckinsByStudent(studentId);
      const latestCheckin = await storage.getLatestWellnessCheckin(studentId);

      // Calculate weekly stats
      const thisWeek = new Date();
      thisWeek.setDate(thisWeek.getDate() - 7);
      const weeklyCheckins = checkins.filter(c => c.checkinDate && new Date(c.checkinDate) >= thisWeek);

      // Calculate mood trend
      const moodValues = weeklyCheckins.map(c => {
        const moodMap = { sad: 1, stressed: 2, okay: 3, good: 4, great: 5 };
        return moodMap[c.mood as keyof typeof moodMap] || 3;
      });
      const avgMood = moodValues.length > 0 ? moodValues.reduce((a, b) => a + b, 0) / moodValues.length : 3;

      // Calculate stress level
      const avgStress = weeklyCheckins.length > 0 
        ? weeklyCheckins.reduce((sum, c) => sum + (c.stressLevel || 0), 0) / weeklyCheckins.length 
        : 2;

      res.json({
        weeklyCheckins: weeklyCheckins.length,
        totalCheckins: 7, // Expected checkins per week
        completionRate: Math.round((weeklyCheckins.length / 7) * 100),
        moodTrend: avgMood >= 3.5 ? 'improving' : avgMood >= 2.5 ? 'stable' : 'declining',
        moodScore: Math.round(avgMood * 20), // Convert to percentage
        stressLevel: avgStress <= 2 ? 'Low' : avgStress <= 3 ? 'Medium' : 'High',
        stressScore: Math.round(avgStress * 20),
        latestCheckin,
        weeklyData: weeklyCheckins.slice(-7)
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch wellness data" });
    }
  });

  // Student mood logs endpoint
  app.get("/api/student/:id/mood-logs", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const checkins = await storage.getWellnessCheckinsByStudent(studentId);
      
      const moodLogs = checkins.map(checkin => ({
        id: checkin.id,
        mood: checkin.mood,
        stressLevel: checkin.stressLevel,
        notes: checkin.notes,
        checkinDate: checkin.checkinDate,
        energyLevel: 5 // Default energy level since it's not in the schema
      }));

      res.json({
        success: true,
        moodLogs: moodLogs.slice(0, 30) // Last 30 check-ins
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch mood logs" 
      });
    }
  });

  // Student wellness activities endpoint
  app.get("/api/student/:id/wellness-activities", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      
      // Mock wellness activities - in production, fetch from database
      const activities = [
        {
          id: "meditation-1",
          title: "5-Minute Breathing Exercise",
          description: "Simple breathing technique to reduce stress",
          category: "mindfulness",
          duration: 5,
          energyLevel: "low",
          moodBoost: 7,
          stressReduction: 8,
          completed: false,
          recommended: true
        },
        {
          id: "physical-1",
          title: "Quick Stretch Break",
          description: "Gentle stretching to improve focus",
          category: "physical",
          duration: 10,
          energyLevel: "low",
          moodBoost: 6,
          stressReduction: 6,
          completed: false,
          recommended: true
        },
        {
          id: "creative-1",
          title: "Doodle Session",
          description: "Creative drawing to express emotions",
          category: "creative",
          duration: 15,
          energyLevel: "medium",
          moodBoost: 8,
          stressReduction: 7,
          completed: false,
          recommended: false
        }
      ];

      res.json({
        success: true,
        activities
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch wellness activities" 
      });
    }
  });

  // Student class overview 
  app.get("/api/student/:id/classes", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const classes = await storage.getClassesByStudent(studentId);

      const classesWithDetails = await Promise.all(
        classes.map(async (classItem) => {
          const assignments = await storage.getAssignmentsByClass(classItem.id);
          const students = await storage.getStudentsByClass(classItem.id);
          const teacher = await storage.getUser(classItem.teacherId);

          return {
            ...classItem,
            teacher: teacher ? `${teacher.firstName} ${teacher.lastName}` : 'Unknown Teacher',
            studentCount: students.length,
            assignmentCount: assignments.length,
            pendingAssignments: assignments.filter(a => a.status === 'pending').length
          };
        })
      );

      res.json(classesWithDetails);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch student classes" });
    }
  });

  // Get assignments for a specific class for a student
  app.get("/api/student/:studentId/assignments/:classId", async (req, res) => {
    try {
      const studentId = parseInt(req.params.studentId);
      const classId = parseInt(req.params.classId);
      
      // Verify student is enrolled in this class
      const studentClasses = await storage.getClassesByStudent(studentId);
      const isEnrolled = studentClasses.some(c => c.id === classId);
      
      if (!isEnrolled) {
        return res.status(403).json({ error: "Student not enrolled in this class" });
      }

      const assignments = await storage.getAssignmentsByClass(classId);
      
      // Add student-specific status if available
      const assignmentsWithStatus = assignments.map(assignment => ({
        ...assignment,
        status: assignment.status || 'pending' // Default to pending if no status
      }));

      res.json(assignmentsWithStatus);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch class assignments" });
    }
  });

  // Live announcements for student
  app.get("/api/student/:id/announcements", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const classes = await storage.getClassesByStudent(studentId);

      const allAnnouncements = [];
      for (const classItem of classes) {
        const announcements = await storage.getMessagesByClass(classItem.id);
        const classAnnouncements = announcements
          .filter(msg => msg.type === "announcement")
          .map(announcement => ({
            ...announcement,
            className: classItem.name,
            classId: classItem.id
          }));
        allAnnouncements.push(...classAnnouncements);
      }

      // Sort by most recent first
      allAnnouncements.sort((a, b) => {
        const dateA = a.sentAt ? new Date(a.sentAt).getTime() : 0;
        const dateB = b.sentAt ? new Date(b.sentAt).getTime() : 0;
        return dateB - dateA;
      });

      res.json(allAnnouncements.slice(0, 10)); // Return latest 10 announcements
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  // Article generation endpoint
  app.get("/api/articles/:topic", async (req, res) => {
    const { topic } = req.params;
    const { audience = 'student' } = req.query;
    
    try {
      const { generateArticle } = await import("./ai-service.ts");
      const article = await generateArticle(topic, audience as 'student' | 'parent');
      res.json(article);
    } catch (error) {
      console.error("Article generation error:", error);
      // Return a fallback article instead of an error
      const fallbackArticle = {
        title: topic,
        content: `# Understanding ${topic}

## Introduction
${topic} is an important concept that can help you in your learning journey. This article will explain what ${topic} is and how you can use it to improve your studies.

## What is ${topic}?
${topic} refers to a set of principles and practices that can enhance your educational experience. It involves understanding how you learn best and applying strategies that work for you.

## Key Benefits
- **Improved Learning**: ${topic} can help you understand concepts more clearly
- **Better Retention**: Using ${topic} techniques helps you remember information longer
- **Increased Confidence**: Mastering ${topic} builds your academic confidence
- **Practical Application**: You can use ${topic} in various subjects and situations

## How to Apply ${topic}
1. **Start Small**: Begin with simple applications of ${topic}
2. **Practice Regularly**: Make ${topic} part of your daily study routine
3. **Seek Help**: Don't hesitate to ask teachers or classmates for guidance
4. **Track Progress**: Monitor how ${topic} is helping your learning

## Tips for Success
- Set realistic goals when working with ${topic}
- Be patient with yourself as you learn
- Celebrate small victories along the way
- Share your knowledge with others

## Conclusion
${topic} is a valuable tool in your educational toolkit. By understanding and applying these concepts, you can become a more effective learner and achieve greater academic success. Remember, learning is a journey, and every step forward is progress!`,
        readingTime: "3 min read"
      };
      res.json(fallbackArticle);
    }
  });

  app.get("/api/ai/interactions/student/:studentId", async (req, res) => {
    try {
      const studentId = parseInt(req.params.studentId);
      const interactions = await storage.getAiInteractionsByStudent(studentId);
      res.json(interactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI interactions" });
    }
  });

  // Class management and student enrollment
  app.post("/api/class/create", async (req, res) => {
    try {
      // Generate unique class code
      const classCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const classData = insertClassSchema.parse({
        ...req.body,
        classCode
      });

      const newClass = await storage.createClass(classData);
      res.json(newClass);
    } catch (error) {
      console.error("Class creation error:", error);
      res.status(500).json({ error: "Failed to create class" });
    }
  });

  app.post("/api/class/enroll", async (req, res) => {
    try {
      const { classCode, studentId } = req.body;

      // Find class by code
      const classData = await storage.getClassByCode(classCode);
      if (!classData) {
        return res.status(404).json({ error: "Class not found with that code" });
      }

      // Enroll student
      const enrollment = await storage.enrollStudentInClass(classData.id, studentId);
      res.json({ message: "Successfully enrolled in class", enrollment, class: classData });
    } catch (error) {
      console.error("Class enrollment error:", error);
      res.status(500).json({ error: "Failed to enroll in class" });
    }
  });

  app.get("/api/class/:classId/students", async (req, res) => {
    try {
      const classId = parseInt(req.params.classId);
      const students = await storage.getStudentsByClass(classId);
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch class students" });
    }
  });

  // Announcements and notifications
  app.post("/api/announcements", async (req, res) => {
    try {
      const { classIds, senderId, content, title } = req.body;
      if (!Array.isArray(classIds) || classIds.length === 0) {
        return res.status(400).json({ message: "classIds array is required" });
      }
      const results = [];
      for (const classId of classIds) {
        const announcement = await storage.createAnnouncement(classId, senderId, content);
        results.push(announcement);
      }
      res.json({ announcements: results });
    } catch (error) {
      res.status(400).json({ message: "Failed to send announcements" });
    }
  });

  app.get("/api/announcements/class/:classId", async (req, res) => {
    try {
      const classId = parseInt(req.params.classId);
      const announcements = await storage.getMessagesByClass(classId);
      res.json(announcements.filter(msg => msg.type === "announcement"));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  // Generated content management
  app.get("/api/teacher/:teacherId/generated-content", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.teacherId);
      const content = await storage.getGeneratedContentByTeacher(teacherId);
      res.json(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch generated content" });
    }
  });

  app.post("/api/teacher/:teacherId/save-content", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.teacherId);
      const { type, title, subject, gradeLevel, content } = req.body;

      const savedContent = await storage.createGeneratedContent({
        teacherId,
        type,
        title,
        subject,
        gradeLevel,
        content
      });

      res.json(savedContent);
    } catch (error) {
      console.error("Save content error:", error);
      res.status(500).json({ error: "Failed to save content" });
    }
  });

  // AI Interactions tracking
  app.get("/api/teacher/:teacherId/ai-interactions", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.teacherId);

      // Get all students for this teacher's classes
      const classes = await storage.getClassesByTeacher(teacherId);
      const allInteractions = [];

      for (const classItem of classes) {
        const students = await storage.getStudentsByClass(classItem.id);
        for (const student of students) {
          const interactions = await storage.getAiInteractionsByStudent(student.id);
          const studentInteractions = interactions.map(interaction => ({
            ...interaction,
            studentName: `${student.firstName} ${student.lastName}`,
            className: classItem.name
          }));
          allInteractions.push(...studentInteractions);
        }
      }

      // Sort by most recent first
      allInteractions.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt.toString()).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt.toString()).getTime() : 0;
        return dateB - dateA;
      });

      res.json(allInteractions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI interactions" });
    }
  });

  app.get("/api/parent/:parentId/student-ai-interactions", async (req, res) => {
    try {
      const parentId = parseInt(req.params.parentId);

      // For demo, assume parent has access to student with ID 1
      const studentId = 1;
      const student = await storage.getUser(studentId);
      const interactions = await storage.getAiInteractionsByStudent(studentId);

      const studentInteractions = interactions.map(interaction => ({
        ...interaction,
        studentName: `${student?.firstName} ${student?.lastName}`
      }));

      // Sort by most recent first
      studentInteractions.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt.toString()).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt.toString()).getTime() : 0;
        return dateB - dateA;
      });

      res.json(studentInteractions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch student AI interactions" });
    }
  });

  // Parent routes
  app.get("/api/parent/:id/dashboard", async (req, res) => {
    try {
      const parentId = parseInt(req.params.id);

      // For demo, assume parent has access to student with ID 1
      const studentId = 1;

      const [student, learningPaths, assignments, achievements, recentActivities] = await Promise.all([
        storage.getUser(studentId),
        storage.getLearningPathsByStudent(studentId),
        storage.getAssignmentsByStudent(studentId),
        storage.getAchievementsByStudent(studentId),
        storage.getActivitiesByStudent(studentId, 5)
      ]);

      const latestWellness = await storage.getLatestWellnessCheckin(studentId);

      // Mock subject progress
      const subjectProgress = {
        math: { grade: "B+", progress: 78, trend: "up" },
        science: { grade: "A-", progress: 89, trend: "up" },
        english: { grade: "B", progress: 72, trend: "stable" },
        history: { grade: "A", progress: 92, trend: "up" }
      };

      res.json({
        student,
        subjectProgress,
        assignments: assignments.filter(a => a.status === "pending"),
        achievements: achievements.slice(-3),
        recentActivities,
        wellness: latestWellness,
        alerts: [
          { type: "assignment", message: "Math homework due tomorrow - not started", severity: "high" },
          { type: "performance", message: "Science grade improved by 12% this week", severity: "positive" },
          { type: "achievement", message: 'Earned "Math Master" badge today!', severity: "positive" }
        ]
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch parent dashboard" });
    }
  });

  // Messages
  app.get("/api/user/:id/messages", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const messages = await storage.getMessagesByUser(userId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const messageData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ message: "Failed to send message" });
    }
  });

  // Games and interactive content
  app.post("/api/games/hangman/check", async (req, res) => {
    try {
      const { word, guess, category } = req.body;

      // Mock hangman logic
      const isCorrect = word.toLowerCase().includes(guess.toLowerCase());
      const result = {
        correct: isCorrect,
        word: isCorrect ? word : word.replace(/[a-zA-Z]/g, '_'),
        remaining: isCorrect ? 6 : 5,
        completed: false
      };

      res.json(result);
    } catch (error) {
      res.status(400).json({ message: "Failed to process guess" });
    }
  });

  app.get("/api/games/words/:category", async (req, res) => {
    try {
      const category = req.params.category;

      const wordCategories = {
        science: ["mitochondria", "chloroplast", "nucleus", "ribosome", "cytoplasm"],
        math: ["polynomial", "quadratic", "derivative", "integral", "function"],
        history: ["revolution", "democracy", "constitution", "civilization", "empire"]
      };

      const words = wordCategories[category as keyof typeof wordCategories] || [];
      const randomWord = words[Math.floor(Math.random() * words.length)];

      res.json({ word: randomWord, hint: `A ${category} term` });
    } catch (error) {
      res.status(400).json({ message: "Failed to get word" });
    }
  });

  // AI assignment generation endpoint
  app.post("/api/ai/generate-assignment", async (req, res) => {
    try {
      const { title, subject, description, assignmentId } = req.body;

      if (!title || !subject || !description) {
        return res.status(400).json({ error: "Title, subject, and description are required" });
      }

      console.log("Generating assignment for:", { title, subject, description });

      let assignment;
      try {
        assignment = await generateAssignment(title, subject, description, 10);
      } catch (error) {
        console.log("AI generation failed, using fallback:", (error as any).message);
        assignment = null;
      }
      console.log('DEBUG assignment:', JSON.stringify(assignment, null, 2));

      console.log("Generated assignment with", assignment?.questions?.length || 0, "questions");

      // Always provide a valid assignment with topic-specific questions
      if (!assignment || !assignment.questions || assignment.questions.length === 0) {
        console.log("Creating comprehensive fallback assignment");
        
        // Use the fallback assignment function directly
        const { generateFallbackAssignment } = require('./ai-service');
        assignment = generateFallbackAssignment(title, subject, description, 10);
      }

      console.log("Sending assignment with", assignment.questions.length, "questions");
      res.json(assignment);
    } catch (error) {
      console.error("Assignment generation route error:", error);
      res.status(500).json({ error: "Failed to generate assignment" });
    }
  });

  // Test endpoint
  app.get("/api/test", (req, res) => {
    console.log("Test endpoint hit");
    res.json({ message: "API is working!" });
  });

  // User currency endpoint
  app.get("/api/users/currency", async (req, res) => {
    try {
      const userId = 1; // Using default user for demo
      let userCurrency = await storage.getUserCurrency(userId);
      
      if (!userCurrency) {
        // Initialize currency if it doesn't exist
        userCurrency = await storage.updateUserCurrency(userId, {
          eduCoins: 250,
          gems: 15,
          hearts: 5,
          level: 1,
          streak: 0,
          xp: 0,
          totalXp: 0
        });
      }
      
      res.json({
        eduCoins: userCurrency.eduCoins,
        gems: userCurrency.gems,
        hearts: userCurrency.hearts,
        level: userCurrency.level,
        streak: userCurrency.streak
      });
    } catch (error) {
      console.error("Currency fetch error:", error);
      res.status(500).json({ error: "Failed to fetch currency" });
    }
  });

  // Shop items endpoint
  app.get("/api/shop/items", async (req, res) => {
    try {
      const { category } = req.query;
      const items = await storage.getShopItems(category as string);
      res.json(items);
    } catch (error) {
      console.error("Shop items fetch error:", error);
      res.status(500).json({ error: "Failed to fetch shop items" });
    }
  });

  // User inventory endpoint
  app.get("/api/users/inventory", async (req, res) => {
    try {
      const userId = 1; // Using default user for demo
      const inventory = await storage.getUserInventory(userId);
      
      // Transform to match expected format
      const formattedInventory = inventory.map(item => ({
        shopItemId: item.shopItemId,
        purchaseDate: item.purchasedAt?.toISOString() || new Date().toISOString()
      }));
      
      res.json(formattedInventory);
    } catch (error) {
      console.error("Inventory fetch error:", error);
      res.status(500).json({ error: "Failed to fetch inventory" });
    }
  });

  // Shop purchase endpoint
  app.post("/api/shop/purchase", async (req, res) => {
    try {
      const { itemId } = req.body;
      const userId = 1; // Using default user for demo

      if (!itemId) {
        return res.status(400).json({ error: "Item ID is required" });
      }

      // Get the item details
      const item = await storage.getShopItemById(itemId);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }

      // Check if user already owns this item
      const userInventory = await storage.getUserInventory(userId);
      const alreadyOwned = userInventory.some(invItem => invItem.shopItemId === itemId);
      if (alreadyOwned) {
        return res.status(400).json({ error: "You already own this item" });
      }

      // Get user's current currency (or create if doesn't exist)
      let userCurrency = await storage.getUserCurrency(userId);
      if (!userCurrency) {
        userCurrency = await storage.updateUserCurrency(userId, {
          eduCoins: 250,
          gems: 15,
          hearts: 5,
          level: 1,
          streak: 0,
          xp: 0,
          totalXp: 0
        });
      }

      const currentAmount = item.currency === 'eduCoins' ? (userCurrency.eduCoins || 0) : (userCurrency.gems || 0);

      if (currentAmount < item.price) {
        return res.status(400).json({ error: `Insufficient ${item.currency}` });
      }

      // Deduct currency and add item to inventory
      await storage.purchaseItem(userId, itemId, item.currency, item.price);

      res.json({ 
        success: true, 
        message: "Item purchased successfully",
        itemId 
      });
    } catch (error) {
      console.error("Purchase error:", error);
      res.status(500).json({ error: "Failed to purchase item" });
    }
  });

  // Save lesson endpoint
  app.post("/api/lessons/save", async (req, res) => {
    try {
      const { title, subject, content, studentId, difficulty, estimatedTime } = req.body;

      if (!title || !subject || !content || !studentId) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Create a saved lesson entry (you can expand this based on your storage needs)
      const savedLesson = {
        id: Date.now(), // Simple ID generation for demo
        title,
        subject,
        content,
        studentId,
        difficulty: difficulty || 1,
        estimatedTime: estimatedTime || 30,
        savedAt: new Date().toISOString(),
        type: 'ai-generated'
      };

      // In a real app, you would save this to your database
      // For now, we'll just return success
      console.log("Saving lesson:", savedLesson);

      res.json({ 
        success: true, 
        message: "Lesson saved successfully",
        lessonId: savedLesson.id 
      });
    } catch (error) {
      console.error("Save lesson error:", error);
      res.status(500).json({ error: "Failed to save lesson" });
    }
  });

  // Achievement System endpoints
  app.get("/api/achievements", (req, res) => {
    const achievements = [
      {
        id: 1,
        title: "Math Master",
        description: "Complete 10 math lessons with perfect scores",
        category: "academic",
        icon: "trophy",
        rarity: "rare",
        points: 100,
        progress: 8,
        maxProgress: 10,
        unlockedAt: null
      },
      {
        id: 2,
        title: "Study Streak Champion",
        description: "Maintain a 7-day learning streak",
        category: "consistency",
        icon: "flame",
        rarity: "epic",
        points: 150,
        unlockedAt: new Date().toISOString()
      },
      {
        id: 3,
        title: "Team Player",
        description: "Complete 3 collaborative challenges",
        category: "collaboration",
        icon: "users",
        rarity: "legendary",
        points: 200,
        progress: 2,
        maxProgress: 3,
        isCollaborative: true,
        collaborators: ["Alice", "Bob"],
        unlockedAt: null
      },
      {
        id: 4,
        title: "Quiz Expert",
        description: "Score 100% on 5 different quizzes",
        category: "academic",
        icon: "star",
        rarity: "common",
        points: 75,
        unlockedAt: new Date().toISOString()
      }
    ];
    res.json(achievements);
  });

  // Collaborative Rewards endpoints
  app.get("/api/collaborative-rewards", (req, res) => {
    const rewards = [
      {
        id: 1,
        title: "Class Math Challenge",
        description: "Help your class reach 1000 total math points this week",
        requiredParticipants: 15,
        currentParticipants: 12,
        participants: ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry", "Iris", "Jack", "Kelly", "Liam"],
        reward: {
          type: "currency",
          amount: 100
        },
        expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true
      },
      {
        id: 2,
        title: "Science Discovery Team",
        description: "Complete the group science project together",
        requiredParticipants: 8,
        currentParticipants: 6,
        participants: ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank"],
        reward: {
          type: "badge",
          badgeId: 15
        },
        expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        isActive: true
      }
    ];
    res.json(rewards);
  });

  app.post("/api/collaborative-rewards/:id/join", (req, res) => {
    const rewardId = parseInt(req.params.id);
    res.json({ 
      success: true, 
      message: "Successfully joined collaborative reward",
      rewardId 
    });
  });

  // Claim achievement endpoint
  app.post("/api/achievements/claim", async (req, res) => {
    try {
      const { achievementId, studentId } = req.body;
      if (!achievementId || !studentId) {
        return res.status(400).json({ error: "achievementId and studentId are required" });
      }

      // Find the achievement for the student
      let achievement = null;
      if (storage.getAchievementById) {
        achievement = await storage.getAchievementById(achievementId);
      } else if (storage.getAchievementsByStudent) {
        const achievements = await storage.getAchievementsByStudent(studentId);
        achievement = achievements.find(a => a.id === achievementId);
      }

      if (!achievement) {
        return res.status(404).json({ error: "Achievement not found" });
      }

      // Mark as claimed/earned
      achievement.earnedAt = new Date();
      if (storage.updateAchievement) {
        await storage.updateAchievement(achievementId, { earnedAt: achievement.earnedAt });
      }

      // Ensure earnedAt is a Date object before returning
      if (achievement.earnedAt && typeof achievement.earnedAt === 'string') {
        achievement.earnedAt = new Date(achievement.earnedAt);
      }

      res.json(achievement);
    } catch (error) {
      res.status(500).json({ error: "Failed to claim achievement" });
    }
  });

  // Reminder endpoint: parent sends reminder to student as a message
  app.post("/api/reminders", async (req, res) => {
    try {
      const { studentId, parentId, type, message, timestamp } = req.body;
      if (!studentId || !parentId || !type || !message) {
        return res.status(400).json({ error: "studentId, parentId, type, and message are required" });
      }
      const reminderMessage = {
        senderId: parentId,
        recipientId: studentId,
        type: "reminder",
        subject: type === "assignment" ? "Assignment Reminder" : "Reminder",
        content: message,
        sentAt: timestamp || new Date().toISOString(),
        read: false
      };
      const created = await storage.createMessage(reminderMessage);
      res.json(created);
    } catch (error) {
      console.error("Reminder creation error:", error);
      res.status(500).json({ error: "Failed to send reminder" });
    }
  });

  // Relationship Management API Endpoints
  
  // Student-Parent Relationships
  app.get("/api/relationships/student-parent", async (req, res) => {
    try {
      const { studentId, parentId } = req.query;
      const relationships = await storage.getStudentParentRelationships(
        studentId ? parseInt(studentId as string) : undefined,
        parentId ? parseInt(parentId as string) : undefined
      );
      res.json(relationships);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch student-parent relationships" });
    }
  });

  app.post("/api/relationships/student-parent", async (req, res) => {
    try {
      const { studentId, parentId, relationshipType = "primary" } = req.body;
      
      if (!studentId || !parentId) {
        return res.status(400).json({ error: "studentId and parentId are required" });
      }

      // Verify that the users exist and have correct roles
      const [student, parent] = await Promise.all([
        storage.getUser(parseInt(studentId)),
        storage.getUser(parseInt(parentId))
      ]);

      if (!student || student.role !== "student") {
        return res.status(400).json({ error: "Invalid student ID" });
      }

      if (!parent || parent.role !== "parent") {
        return res.status(400).json({ error: "Invalid parent ID" });
      }

      const relationship = await storage.createStudentParentRelationship({
        studentId: parseInt(studentId),
        parentId: parseInt(parentId),
        relationshipType,
        isActive: true
      });

      res.json(relationship);
    } catch (error) {
      res.status(500).json({ error: "Failed to create student-parent relationship" });
    }
  });

  app.put("/api/relationships/student-parent/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const relationship = await storage.updateStudentParentRelationship(id, updates);
      res.json(relationship);
    } catch (error) {
      res.status(500).json({ error: "Failed to update student-parent relationship" });
    }
  });

  app.delete("/api/relationships/student-parent/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteStudentParentRelationship(id);
      res.json({ message: "Relationship deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete student-parent relationship" });
    }
  });

  // Student-Teacher Relationships
  app.get("/api/relationships/student-teacher", async (req, res) => {
    try {
      const { studentId, teacherId } = req.query;
      const relationships = await storage.getStudentTeacherRelationships(
        studentId ? parseInt(studentId as string) : undefined,
        teacherId ? parseInt(teacherId as string) : undefined
      );
      res.json(relationships);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch student-teacher relationships" });
    }
  });

  app.post("/api/relationships/student-teacher", async (req, res) => {
    try {
      const { studentId, teacherId, subject, gradeLevel, relationshipType = "primary" } = req.body;
      
      if (!studentId || !teacherId) {
        return res.status(400).json({ error: "studentId and teacherId are required" });
      }

      // Verify that the users exist and have correct roles
      const [student, teacher] = await Promise.all([
        storage.getUser(parseInt(studentId)),
        storage.getUser(parseInt(teacherId))
      ]);

      if (!student || student.role !== "student") {
        return res.status(400).json({ error: "Invalid student ID" });
      }

      if (!teacher || teacher.role !== "teacher") {
        return res.status(400).json({ error: "Invalid teacher ID" });
      }

      const relationship = await storage.createStudentTeacherRelationship({
        studentId: parseInt(studentId),
        teacherId: parseInt(teacherId),
        subject,
        gradeLevel,
        relationshipType,
        isActive: true
      });

      res.json(relationship);
    } catch (error) {
      res.status(500).json({ error: "Failed to create student-teacher relationship" });
    }
  });

  app.put("/api/relationships/student-teacher/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const relationship = await storage.updateStudentTeacherRelationship(id, updates);
      res.json(relationship);
    } catch (error) {
      res.status(500).json({ error: "Failed to update student-teacher relationship" });
    }
  });

  app.delete("/api/relationships/student-teacher/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteStudentTeacherRelationship(id);
      res.json({ message: "Relationship deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete student-teacher relationship" });
    }
  });

  // Parent-Teacher Relationships
  app.get("/api/relationships/parent-teacher", async (req, res) => {
    try {
      const { parentId, teacherId, studentId } = req.query;
      const relationships = await storage.getParentTeacherRelationships(
        parentId ? parseInt(parentId as string) : undefined,
        teacherId ? parseInt(teacherId as string) : undefined,
        studentId ? parseInt(studentId as string) : undefined
      );
      res.json(relationships);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parent-teacher relationships" });
    }
  });

  app.post("/api/relationships/parent-teacher", async (req, res) => {
    try {
      const { parentId, teacherId, studentId, relationshipType = "academic" } = req.body;
      
      if (!parentId || !teacherId || !studentId) {
        return res.status(400).json({ error: "parentId, teacherId, and studentId are required" });
      }

      // Verify that the users exist and have correct roles
      const [parent, teacher, student] = await Promise.all([
        storage.getUser(parseInt(parentId)),
        storage.getUser(parseInt(teacherId)),
        storage.getUser(parseInt(studentId))
      ]);

      if (!parent || parent.role !== "parent") {
        return res.status(400).json({ error: "Invalid parent ID" });
      }

      if (!teacher || teacher.role !== "teacher") {
        return res.status(400).json({ error: "Invalid teacher ID" });
      }

      if (!student || student.role !== "student") {
        return res.status(400).json({ error: "Invalid student ID" });
      }

      const relationship = await storage.createParentTeacherRelationship({
        parentId: parseInt(parentId),
        teacherId: parseInt(teacherId),
        studentId: parseInt(studentId),
        relationshipType,
        isActive: true
      });

      res.json(relationship);
    } catch (error) {
      res.status(500).json({ error: "Failed to create parent-teacher relationship" });
    }
  });

  app.put("/api/relationships/parent-teacher/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const relationship = await storage.updateParentTeacherRelationship(id, updates);
      res.json(relationship);
    } catch (error) {
      res.status(500).json({ error: "Failed to update parent-teacher relationship" });
    }
  });

  app.delete("/api/relationships/parent-teacher/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteParentTeacherRelationship(id);
      res.json({ message: "Relationship deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete parent-teacher relationship" });
    }
  });

  // Convenience endpoints for getting related users
  app.get("/api/users/:userId/students", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== "parent") {
        return res.status(400).json({ error: "User must be a parent" });
      }

      const students = await storage.getStudentsByParent(userId);
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  app.get("/api/users/:userId/parents", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== "student") {
        return res.status(400).json({ error: "User must be a student" });
      }

      const parents = await storage.getParentsByStudent(userId);
      res.json(parents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parents" });
    }
  });

  app.get("/api/users/:userId/teachers", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(400).json({ error: "User not found" });
      }

      let teachers: User[] = [];
      if (user.role === "student") {
        teachers = await storage.getTeachersByStudent(userId);
      } else if (user.role === "parent") {
        teachers = await storage.getTeachersByParent(userId);
      } else {
        return res.status(400).json({ error: "User must be a student or parent" });
      }

      res.json(teachers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch teachers" });
    }
  });

  app.get("/api/users/:userId/students-taught", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== "teacher") {
        return res.status(400).json({ error: "User must be a teacher" });
      }

      const students = await storage.getStudentsByTeacher(userId);
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  app.get("/api/users/:userId/parents-of-students", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== "teacher") {
        return res.status(400).json({ error: "User must be a teacher" });
      }

      const parents = await storage.getParentsByTeacher(userId);
      res.json(parents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parents" });
    }
  });

  // Enhanced AI PDF grading endpoint with OCR and answer key comparison
  app.post("/api/ai/grade-pdf", upload.single("pdf"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No PDF file uploaded" });
      }

      const { answerKey, subject, gradeLevel, studentId } = req.body;
      
      if (!answerKey || !subject || !gradeLevel) {
        return res.status(400).json({ 
          error: "Missing required fields: answerKey, subject, gradeLevel" 
        });
      }

      // Extract text from PDF using OCR
      const extractedText = await aiGradingService.extractTextFromPDF(req.file.buffer);
      
      // Get student profile for personalized grading
      let studentProfile: StudentProfile | undefined;
      if (studentId) {
        try {
          const student = await storage.getUser(parseInt(studentId));
          if (student) {
            studentProfile = {
              learningStyle: "visual", // Default, could be stored in DB
              strengths: [],
              challenges: [],
              accommodations: [],
              gradeLevel: student.gradeLevel || gradeLevel,
              subjects: []
            };
          }
        } catch (error) {
          console.log("Could not fetch student profile:", error);
        }
      }

      // Grade the assignment using AI
      const gradingResult = await aiGradingService.gradeAssignment(
        extractedText,
        answerKey,
        subject,
        gradeLevel,
        studentProfile
      );

      // Generate learning recommendations
      const recommendations = studentProfile ? 
        await aiGradingService.generateLearningRecommendations(
          gradingResult,
          studentProfile,
          subject
        ) : [];

      res.json({
        ...gradingResult,
        learningRecommendations: recommendations,
        studentId: studentId ? parseInt(studentId) : null
      });
    } catch (err) {
      console.error("PDF grading error:", err);
      res.status(500).json({ error: "Failed to grade PDF." });
    }
  });

  // Enhanced AI teacher feedback endpoint
  app.post("/api/ai/teacher-feedback", async (req, res) => {
    try {
      const feedbackData: TeacherFeedback = req.body;
      
      // Validate required fields
      if (!feedbackData.studentId || !feedbackData.assignmentId || !feedbackData.feedback) {
        return res.status(400).json({ 
          error: "Missing required fields: studentId, assignmentId, feedback" 
        });
      }

      // Get the grading result for this assignment (if available)
      const gradingResult = await storage.getAssignmentGrade(feedbackData.assignmentId);
      
      // Process teacher feedback and generate adaptive learning plan
      const adaptivePlan = await aiGradingService.processTeacherFeedback(
        feedbackData,
        gradingResult || {
          grade: 0,
          feedback: "",
          rubric: { accuracy: 0, completeness: 0, presentation: 0, originality: 0, total: 0 },
          extractedText: "",
          answerAnalysis: { correct: 0, incorrect: 0, partial: 0, total: 0 },
          detailedFeedback: []
        }
      );

      // Store the feedback and adaptive plan
      await storage.storeTeacherFeedback({
        ...feedbackData,
        adaptivePlan,
        timestamp: new Date().toISOString()
      });

      res.json({ 
        success: true, 
        adaptivePlan,
        message: "Feedback processed and adaptive learning plan generated"
      });
    } catch (err) {
      console.error("Teacher feedback error:", err);
      res.status(500).json({ error: "Failed to submit feedback." });
    }
  });

  // In-memory storage for demo
  const gradeHistory: any[] = [];
  const feedbackHistory: any[] = [];
  const pdfStorage: { [key: string]: Buffer } = {};

  // Get students for a teacher
  app.get("/api/teacher/:id/students", async (req, res) => {
    try {
      // For demo, return mock students
      res.json([
        { id: 1, name: "Alex Thompson" },
        { id: 2, name: "Maya Patel" },
        { id: 3, name: "James Chen" },
      ]);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  // Get assignments for a teacher
  app.get("/api/teacher/:id/assignments", async (req, res) => {
    try {
      // For demo, return mock assignments
      res.json([
        { id: 1, title: "Algebra Homework #5" },
        { id: 2, title: "Biology Lab Report" },
        { id: 3, title: "History Essay" },
      ]);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch assignments" });
    }
  });

  // Enhanced teacher PDF upload and grading endpoint
  app.post("/api/teacher/:id/grade-upload", upload.single("pdf"), async (req, res) => {
    try {
      const teacherId = parseInt(req.params.id);
      if (!req.file) {
        return res.status(400).json({ error: "No PDF file uploaded" });
      }
      const { studentId, assignmentId, answerKey, subject, gradeLevel } = req.body;
      if (!studentId || !assignmentId || !answerKey || !subject || !gradeLevel) {
        return res.status(400).json({ 
          error: "Missing required fields: studentId, assignmentId, answerKey, subject, gradeLevel" 
        });
      }
      // Extract text from PDF using OCR
      const extractedText = await aiGradingService.extractTextFromPDF(req.file.buffer);

      // Plagiarism/originality check
      let originality: { score: number | null; reportUrl: string | null } = { score: null, reportUrl: null };
      try {
        originality = await checkPlagiarismWithCopyleaks(extractedText);
      } catch (err) {
        console.error("Plagiarism check error:", err);
      }

      // Get student profile for personalized grading
      let studentProfile: StudentProfile | undefined;
      try {
        const student = await storage.getUser(parseInt(studentId));
        if (student) {
          studentProfile = {
            learningStyle: "visual", // Could be stored in DB
            strengths: [],
            challenges: [],
            accommodations: [],
            gradeLevel: student.gradeLevel || gradeLevel,
            subjects: []
          };
        }
      } catch (error) {
        console.log("Could not fetch student profile:", error);
      }
      // Grade the assignment using AI
      const gradingResult = await aiGradingService.gradeAssignment(
        extractedText,
        answerKey,
        subject,
        gradeLevel,
        studentProfile
      );
      // Generate learning recommendations
      const recommendations = studentProfile ? 
        await aiGradingService.generateLearningRecommendations(
          gradingResult,
          studentProfile,
          subject
        ) : [];
      // Store the grading result
      const gradeRecord = {
        id: gradeHistory.length + 1,
        teacherId,
        studentId: parseInt(studentId),
        assignmentId: parseInt(assignmentId),
        grade: gradingResult.grade,
        feedback: gradingResult.feedback,
        rubric: gradingResult.rubric,
        answerAnalysis: gradingResult.answerAnalysis,
        detailedFeedback: gradingResult.detailedFeedback,
        learningRecommendations: recommendations,
        extractedText,
        originalityScore: originality.score,
        originalityReportUrl: originality.reportUrl,
        date: new Date().toISOString().slice(0, 10),
      };
      gradeHistory.push(gradeRecord);
      // Update assignment grade in database
      try {
        await storage.updateAssignmentGrade(
          parseInt(assignmentId),
          gradingResult.grade,
          gradingResult.feedback
        );
      } catch (error) {
        console.log("Could not update assignment grade in database:", error);
      }
      res.json({ 
        ...gradingResult,
        learningRecommendations: recommendations,
        originalityScore: originality.score,
        originalityReportUrl: originality.reportUrl,
        gradeRecord
      });
    } catch (err) {
      console.error("Teacher grade upload error:", err);
      res.status(500).json({ error: "Failed to upload and grade PDF." });
    }
  });

  // Enhanced teacher feedback endpoint with adaptive learning
  app.post("/api/teacher/:id/grade-feedback", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.id);
      const { 
        studentId, 
        assignmentId, 
        feedback, 
        tags, 
        categories,
        learningRecommendations,
        nextSteps 
      } = req.body;
      
      if (!studentId || !assignmentId || !feedback) {
        return res.status(400).json({ 
          error: "Missing required fields: studentId, assignmentId, feedback" 
        });
      }

      // Get the grading result for this assignment
      const gradeRecord = gradeHistory.find(
        g => g.studentId === parseInt(studentId) && g.assignmentId === parseInt(assignmentId)
      );

      // Process teacher feedback and generate adaptive learning plan
      const adaptivePlan = await aiGradingService.processTeacherFeedback(
        {
          studentId: parseInt(studentId),
          assignmentId: parseInt(assignmentId),
          feedback,
          tags: tags || [],
          categories: categories || [],
          learningRecommendations: learningRecommendations || [],
          nextSteps: nextSteps || []
        },
        gradeRecord || {
          grade: 0,
          feedback: "",
          rubric: { accuracy: 0, completeness: 0, presentation: 0, originality: 0, total: 0 },
          extractedText: "",
          answerAnalysis: { correct: 0, incorrect: 0, partial: 0, total: 0 },
          detailedFeedback: []
        }
      );

      // Store the feedback
      const feedbackRecord = {
        id: feedbackHistory.length + 1,
        teacherId,
        studentId: parseInt(studentId),
        assignmentId: parseInt(assignmentId),
        feedback,
        tags: tags || [],
        categories: categories || [],
        learningRecommendations: learningRecommendations || [],
        nextSteps: nextSteps || [],
        adaptivePlan,
        date: new Date().toISOString().slice(0, 10),
      };
      
      feedbackHistory.push(feedbackRecord);

      res.json({ 
        success: true, 
        adaptivePlan,
        feedbackRecord,
        message: "Feedback submitted and adaptive learning plan generated"
      });
    } catch (err) {
      console.error("Teacher feedback error:", err);
      res.status(500).json({ error: "Failed to submit feedback." });
    }
  });

  // Get grading/feedback history with enhanced data
  app.get("/api/teacher/:id/grade-history", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;
      // Merge gradeHistory and feedbackHistory by student/assignment
      const history = gradeHistory
        .filter(g => g.teacherId === teacherId)
        .map(g => {
          const feedback = feedbackHistory.find(
            f => f.studentId === g.studentId && f.assignmentId === g.assignmentId
          );
          return {
            ...g,
            teacherFeedback: feedback ? feedback.feedback : null,
            tags: feedback ? feedback.tags : [],
            categories: feedback ? feedback.categories : [],
            adaptivePlan: feedback ? feedback.adaptivePlan : null,
            learningRecommendations: feedback ? feedback.learningRecommendations : [],
            nextSteps: feedback ? feedback.nextSteps : []
          };
        });
      res.json(history.slice(offset, offset + limit));
    } catch (err) {
      console.error("Grade history error:", err);
      res.status(500).json({ error: "Failed to fetch grade history." });
    }
  });

  // Get student profile for personalized learning
  app.get("/api/student/:id/profile", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const student = await storage.getUser(studentId);
      
      if (!student || student.role !== "student") {
        return res.status(404).json({ error: "Student not found" });
      }

      // In a real app, this would come from a student_profiles table
      const profile = {
        id: studentId,
        learningStyle: "visual", // Could be stored in DB
        strengths: ["Problem solving", "Creative thinking"],
        challenges: ["Time management", "Attention to detail"],
        accommodations: ["Extended time", "Quiet testing environment"],
        gradeLevel: student.gradeLevel,
        subjects: ["Math", "Science", "English"],
        interests: ["Technology", "Art"],
        goals: ["Improve math skills", "Develop writing abilities"]
      };

      res.json(profile);
    } catch (err) {
      console.error("Student profile error:", err);
      res.status(500).json({ error: "Failed to fetch student profile." });
    }
  });

  // Update student profile
  app.put("/api/student/:id/profile", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const profileData = req.body;
      
      // In a real app, this would update a student_profiles table
      // For now, just return success
      res.json({ 
        success: true, 
        message: "Student profile updated successfully",
        profile: { id: studentId, ...profileData }
      });
    } catch (err) {
      console.error("Update student profile error:", err);
      res.status(500).json({ error: "Failed to update student profile." });
    }
  });

  // Google Classroom integration endpoints
  app.get("/api/classroom/assignments", async (req, res) => {
    try {
      const { courseId } = req.query;
      
      // In a real app, this would integrate with Google Classroom API
      // For now, return mock data
      const assignments = [
        {
          id: "gc_1",
          title: "Algebra Homework #5",
          courseId: courseId || "course_1",
          dueDate: "2024-01-15",
          status: "active"
        },
        {
          id: "gc_2", 
          title: "Biology Lab Report",
          courseId: courseId || "course_1",
          dueDate: "2024-01-20",
          status: "active"
        }
      ];
      
      res.json(assignments);
    } catch (err) {
      console.error("Google Classroom assignments error:", err);
      res.status(500).json({ error: "Failed to fetch Google Classroom assignments." });
    }
  });

  app.post("/api/classroom/sync-assignment", async (req, res) => {
    try {
      const { assignmentId, courseId, title, dueDate } = req.body;
      
      // In a real app, this would sync with Google Classroom
      // For now, just return success
      res.json({ 
        success: true, 
        message: "Assignment synced with Google Classroom",
        assignment: { id: assignmentId, title, courseId, dueDate }
      });
    } catch (err) {
      console.error("Google Classroom sync error:", err);
      res.status(500).json({ error: "Failed to sync with Google Classroom." });
    }
  });

  // Google Classroom Integration APIs
  app.post("/api/google-classroom/connect", async (req, res) => {
    try {
      const { userId } = req.body;
      
      // In a real implementation, this would handle Google OAuth
      // For demo purposes, we'll simulate a successful connection
      
      // Store connection status in database
      await storage.updateUserGoogleClassroomConnection(userId, true);
      
      res.json({
        success: true,
        message: "Successfully connected to Google Classroom",
        accessToken: "demo_access_token_12345"
      });
    } catch (error) {
      console.error("Google Classroom connection error:", error);
      res.status(500).json({ error: "Failed to connect to Google Classroom" });
    }
  });

  app.get("/api/google-classroom/courses", async (req, res) => {
    try {
      // In a real implementation, this would fetch from Google Classroom API
      // For demo purposes, return mock courses
      const mockCourses = [
        {
          id: "course_1",
          name: "Advanced Mathematics",
          section: "Period 1",
          description: "Advanced mathematical concepts and problem-solving",
          enrollmentCode: "ABC123",
          teacherGroupEmail: "teacher@school.edu",
          courseGroupEmail: "math@school.edu",
          state: "active"
        },
        {
          id: "course_2", 
          name: "Biology",
          section: "Period 2",
          description: "Life sciences and laboratory experiments",
          enrollmentCode: "DEF456",
          teacherGroupEmail: "bio@school.edu",
          courseGroupEmail: "biology@school.edu",
          state: "active"
        },
        {
          id: "course_3",
          name: "English Literature",
          section: "Period 3", 
          description: "Classic literature and writing skills",
          enrollmentCode: "GHI789",
          teacherGroupEmail: "english@school.edu",
          courseGroupEmail: "literature@school.edu",
          state: "active"
        }
      ];
      
      res.json({
        success: true,
        courses: mockCourses
      });
    } catch (error) {
      console.error("Google Classroom courses error:", error);
      res.status(500).json({ error: "Failed to fetch Google Classroom courses" });
    }
  });

  app.get("/api/google-classroom/assignments", async (req, res) => {
    try {
      // In a real implementation, this would fetch from Google Classroom API
      // For demo purposes, return mock assignments
      const mockAssignments = [
        {
          id: "assignment_1",
          title: "Algebra Problem Set #5",
          description: "Complete problems 1-20 on quadratic equations",
          dueDate: "2024-01-15T23:59:00Z",
          courseName: "Advanced Mathematics",
          courseId: "course_1",
          status: "active",
          materials: [
            {
              id: "material_1",
              title: "Problem Set PDF",
              type: "drive_file",
              url: "https://drive.google.com/file/d/123"
            }
          ]
        },
        {
          id: "assignment_2",
          title: "Biology Lab Report",
          description: "Write a lab report on photosynthesis experiment",
          dueDate: "2024-01-18T23:59:00Z", 
          courseName: "Biology",
          courseId: "course_2",
          status: "active",
          materials: [
            {
              id: "material_2",
              title: "Lab Instructions",
              type: "drive_file",
              url: "https://drive.google.com/file/d/456"
            }
          ]
        },
        {
          id: "assignment_3",
          title: "Essay on Shakespeare",
          description: "Write a 5-page essay on Hamlet",
          dueDate: "2024-01-20T23:59:00Z",
          courseName: "English Literature", 
          courseId: "course_3",
          status: "active",
          materials: [
            {
              id: "material_3",
              title: "Essay Guidelines",
              type: "drive_file",
              url: "https://drive.google.com/file/d/789"
            }
          ]
        }
      ];
      
      res.json({
        success: true,
        assignments: mockAssignments
      });
    } catch (error) {
      console.error("Google Classroom assignments error:", error);
      res.status(500).json({ error: "Failed to fetch Google Classroom assignments" });
    }
  });

  app.get("/api/google-classroom/courses/:courseId/assignments", async (req, res) => {
    try {
      const { courseId } = req.params;
      
      // In a real implementation, this would fetch from Google Classroom API
      // For demo purposes, return mock assignments for the specific course
      const mockAssignments = [
        {
          id: "assignment_1",
          title: "Course Assignment",
          description: "Assignment for course " + courseId,
          dueDate: "2024-01-15T23:59:00Z",
          courseName: "Course " + courseId,
          courseId: courseId,
          status: "active",
          materials: []
        }
      ];
      
      res.json({
        success: true,
        assignments: mockAssignments
      });
    } catch (error) {
      console.error("Google Classroom course assignments error:", error);
      res.status(500).json({ error: "Failed to fetch course assignments" });
    }
  });

  // Enhanced OCR API with Google Lens-like functionality
  app.post("/api/ai/enhanced-ocr", async (req, res) => {
    try {
      const { image, options } = req.body;
      
      if (!image) {
        return res.status(400).json({ error: "No image provided" });
      }

      // In a real implementation, this would use Google Cloud Vision API
      // For demo purposes, return mock OCR results
      const mockOCRResult = {
        text: "Sample extracted text from the image. This would contain the actual student work in production.",
        confidence: 0.92,
        boundingBoxes: [
          {
            text: "Sample text",
            x: 10,
            y: 10,
            width: 100,
            height: 20
          }
        ],
        language: "en",
        processingTime: 1250,
        handwritingDetected: true,
        mathExpressions: ["2x + 5 = 13", "x = 4"],
        textBlocks: 5
      };

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000));

      res.json({
        success: true,
        result: mockOCRResult
      });
    } catch (error) {
      console.error("Enhanced OCR error:", error);
      res.status(500).json({ error: "Failed to process image with OCR" });
    }
  });

  // Peer comparison endpoint
  app.get("/api/class/:classId/assignment/:assignmentId/peer-grades", async (req, res) => {
    try {
      const classId = parseInt(req.params.classId);
      const assignmentId = parseInt(req.params.assignmentId);
      // Get all grades for this assignment in this class
      const peerGrades = gradeHistory.filter(
        g => g.assignmentId === assignmentId && g.classId === classId
      );
      const grades = peerGrades.map(g => g.grade);
      grades.sort((a, b) => a - b);
      const avg = grades.length ? (grades.reduce((a, b) => a + b, 0) / grades.length) : null;
      const min = grades.length ? grades[0] : null;
      const max = grades.length ? grades[grades.length - 1] : null;
      const median = grades.length ? (grades.length % 2 === 1 ? grades[Math.floor(grades.length / 2)] : (grades[grades.length / 2 - 1] + grades[grades.length / 2]) / 2) : null;
      res.json({
        grades,
        average: avg,
        min,
        max,
        median,
        count: grades.length
      });
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch peer grades" });
    }
  });

  // Student To-Do endpoint
  app.get("/api/student/:id/todo", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      // Get all assignments for this student that are pending
      const assignments = await storage.getAssignmentsByStudent(studentId);
      const todo = assignments.filter(
        (a: any) => a.studentId === studentId && a.status === 'pending'
      );
      res.json(todo);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch student to-do list" });
    }
  });

  // Teacher To-Review endpoint
  app.get("/api/teacher/:id/to-review", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.id);
      // Get all assignments for this teacher that are submitted but not yet graded
      const assignments = await storage.getAssignmentsByTeacher(teacherId);
      const toReview = assignments.filter(
        (a: any) => a.teacherId === teacherId && a.status === 'submitted'
      );
      res.json(toReview);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch teacher to-review list" });
    }
  });

  // Bulk archive classes endpoint
  app.post("/api/class/archive", async (req, res) => {
    try {
      const { classIds } = req.body;
      if (!Array.isArray(classIds) || classIds.length === 0) {
        return res.status(400).json({ message: "classIds array is required" });
      }
      const results = [];
      for (const classId of classIds) {
        const archived = await storage.archiveClass(classId);
        results.push(archived);
      }
      res.json({ archived: results });
    } catch (error) {
      res.status(400).json({ message: "Failed to archive classes" });
    }
  });

  // Bulk delete classes endpoint
  app.post("/api/class/delete", async (req, res) => {
    try {
      const { classIds } = req.body;
      if (!Array.isArray(classIds) || classIds.length === 0) {
        return res.status(400).json({ message: "classIds array is required" });
      }
      const results = [];
      for (const classId of classIds) {
        const deleted = await storage.deleteClass(classId);
        results.push(deleted);
      }
      res.json({ deleted: results });
    } catch (error) {
      res.status(400).json({ message: "Failed to delete classes" });
    }
  });

  // In-memory comment bank storage
  const commentBank: { [teacherId: number]: { id: number, text: string }[] } = {};
  let commentIdCounter = 1;

  // Get all comments
  app.get("/api/teacher/:id/comment-bank", (req, res) => {
    const teacherId = parseInt(req.params.id);
    res.json(commentBank[teacherId] || []);
  });
  // Add a comment
  app.post("/api/teacher/:id/comment-bank", (req, res) => {
    const teacherId = parseInt(req.params.id);
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Text is required" });
    const comment = { id: commentIdCounter++, text };
    if (!commentBank[teacherId]) commentBank[teacherId] = [];
    commentBank[teacherId].push(comment);
    res.json(comment);
  });
  // Edit a comment
  app.put("/api/teacher/:id/comment-bank/:commentId", (req, res) => {
    const teacherId = parseInt(req.params.id);
    const commentId = parseInt(req.params.commentId);
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Text is required" });
    const comments = commentBank[teacherId] || [];
    const comment = comments.find(c => c.id === commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    comment.text = text;
    res.json(comment);
  });
  // Delete a comment
  app.delete("/api/teacher/:id/comment-bank/:commentId", (req, res) => {
    const teacherId = parseInt(req.params.id);
    const commentId = parseInt(req.params.commentId);
    if (!commentBank[teacherId]) return res.status(404).json({ message: "Comment not found" });
    commentBank[teacherId] = commentBank[teacherId].filter(c => c.id !== commentId);
    res.json({ success: true });
  });

  // In-memory grading settings
  const gradingPeriods: { [teacherId: number]: { id: number, name: string }[] } = {};
  const gradingScales: { [teacherId: number]: { id: number, name: string, values: string[] }[] } = {};
  let gradingPeriodId = 1;
  let gradingScaleId = 1;

  // Get grading settings
  app.get("/api/teacher/:id/grading-settings", (req, res) => {
    const teacherId = parseInt(req.params.id);
    res.json({
      periods: gradingPeriods[teacherId] || [],
      scales: gradingScales[teacherId] || []
    });
  });
  // Add grading period
  app.post("/api/teacher/:id/grading-period", (req, res) => {
    const teacherId = parseInt(req.params.id);
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "Name is required" });
    const period = { id: gradingPeriodId++, name };
    if (!gradingPeriods[teacherId]) gradingPeriods[teacherId] = [];
    gradingPeriods[teacherId].push(period);
    res.json(period);
  });
  // Delete grading period
  app.delete("/api/teacher/:id/grading-period/:periodId", (req, res) => {
    const teacherId = parseInt(req.params.id);
    const periodId = parseInt(req.params.periodId);
    if (!gradingPeriods[teacherId]) return res.status(404).json({ message: "Not found" });
    gradingPeriods[teacherId] = gradingPeriods[teacherId].filter(p => p.id !== periodId);
    res.json({ success: true });
  });
  // Add grading scale
  app.post("/api/teacher/:id/grading-scale", (req, res) => {
    const teacherId = parseInt(req.params.id);
    const { name, values } = req.body;
    if (!name || !Array.isArray(values) || values.length === 0) return res.status(400).json({ message: "Name and values required" });
    const scale = { id: gradingScaleId++, name, values };
    if (!gradingScales[teacherId]) gradingScales[teacherId] = [];
    gradingScales[teacherId].push(scale);
    res.json(scale);
  });
  // Delete grading scale
  app.delete("/api/teacher/:id/grading-scale/:scaleId", (req, res) => {
    const teacherId = parseInt(req.params.id);
    const scaleId = parseInt(req.params.scaleId);
    if (!gradingScales[teacherId]) return res.status(404).json({ message: "Not found" });
    gradingScales[teacherId] = gradingScales[teacherId].filter(s => s.id !== scaleId);
    res.json({ success: true });
  });

  // --- Real-time chat and video call integration ---
  const messages: { [key: string]: { senderId: number, recipientId: number, content: string, timestamp: string }[] } = {};

  // Fetch message history
  app.get("/api/messages", (req, res) => {
    const { parentId, teacherId } = req.query;
    if (!parentId || !teacherId) return res.status(400).json({ message: "parentId and teacherId required" });
    const key = `${parentId}_${teacherId}`;
    res.json(messages[key] || []);
  });

  // Send a message (and emit via Socket.io)
  app.post("/api/messages", (req, res) => {
    const { parentId, teacherId, senderId, content } = req.body;
    if (!parentId || !teacherId || !senderId || !content) return res.status(400).json({ message: "Missing fields" });
    const key = `${parentId}_${teacherId}`;
    const msg = { senderId, recipientId: senderId === Number(parentId) ? Number(teacherId) : Number(parentId), content, timestamp: new Date().toISOString() };
    if (!messages[key]) messages[key] = [];
    messages[key].push(msg);
    if (io) io.to(key).emit("chat_message", msg);
    res.json(msg);
  });

  // Video call room (Jitsi)
  app.get("/api/video-room", (req, res) => {
    const { parentId, teacherId } = req.query;
    if (!parentId || !teacherId) return res.status(400).json({ message: "parentId and teacherId required" });
    // Use a deterministic room name for the pair
    const room = `ParentTeacherRoom_${parentId}_${teacherId}`;
    res.json({ room });
  });

  // --- Socket.io setup ---
  const http = await import("http");
  const { Server: IOServer } = await import("socket.io");
  const httpServer = http.createServer(app);
  const io = new IOServer(httpServer, { cors: { origin: "*" } });

  io.on("connection", (socket) => {
    socket.on("join_room", (key) => {
      socket.join(key);
    });
  });

  // Live external resources endpoint
  app.get("/api/resources", async (req, res) => {
    const { type = "education", query = "", subject = "", gradeLevel = "" } = req.query;
    try {
      let results = [];
      
      if (type === "education") {
        // Multiple educational sources
        const sources = [
          {
            name: "Edutopia",
            url: "https://www.edutopia.org/rss.xml",
            category: "Teaching Strategies"
          },
          {
            name: "Khan Academy",
            url: "https://www.khanacademy.org/api/v1/topics",
            category: "Interactive Learning"
          },
          {
            name: "OpenStax",
            url: "https://openstax.org/api/v2/pages",
            category: "Open Textbooks"
          },
          {
            name: "PBS LearningMedia",
            url: "https://www.pbslearningmedia.org/api/v2/search",
            category: "Multimedia Resources"
          }
        ];

        // Try to fetch from multiple sources
        for (const source of sources) {
          try {
            if (source.name === "Edutopia") {
              const feedRes = await axios.get(source.url, { timeout: 5000 });
              const xml2js = await import("xml2js");
              const parsed = await xml2js.parseStringPromise(feedRes.data);
              const items = parsed.rss.channel[0].item.map((item: any) => ({
                title: item.title[0],
                description: item.description[0],
                url: item.link[0],
                category: source.category,
                source: source.name,
                type: "article"
              }));
              results.push(...items);
            } else {
              // For other sources, create mock data for now
              // In production, implement proper API calls
              const mockItems = [
                {
                  title: `${source.name} - ${subject || 'Educational'} Resources`,
                  description: `High-quality ${source.category.toLowerCase()} from ${source.name}`,
                  url: `https://${source.name.toLowerCase().replace(' ', '')}.org`,
                  category: source.category,
                  source: source.name,
                  type: "resource"
                }
              ];
              results.push(...mockItems);
            }
          } catch (error) {
            console.log(`Failed to fetch from ${source.name}:`, error instanceof Error ? error.message : String(error));
          }
        }

        // Filter results based on query and subject
        results = results.filter((r: any) => {
          const matchesQuery = !query || 
            (typeof r.title === 'string' ? r.title.toLowerCase() : '').includes(typeof query === 'string' ? query.toLowerCase() : '') ||
            (typeof r.description === 'string' ? r.description.toLowerCase() : '').includes(typeof query === 'string' ? query.toLowerCase() : '');
          const matchesSubject = !subject || 
            (typeof r.title === 'string' ? r.title.toLowerCase() : '').includes(typeof subject === 'string' ? subject.toLowerCase() : '') ||
            (typeof r.description === 'string' ? r.description.toLowerCase() : '').includes(typeof subject === 'string' ? subject.toLowerCase() : '');
          return matchesQuery && matchesSubject;
        });

      } else if (type === "wellness") {
        try {
          // CDC Newsroom RSS feed
          const feedUrl = "https://tools.cdc.gov/api/v2/resources/media/403372.rss";
          const feedRes = await axios.get(feedUrl, { timeout: 5000 });
          const xml2js = await import("xml2js");
          const parsed = await xml2js.parseStringPromise(feedRes.data);
          results = parsed.rss.channel[0].item.map((item: any) => ({
            title: item.title[0],
            description: item.description[0],
            url: item.link[0],
            category: "Wellness",
            source: "CDC",
            type: "article"
          })).filter((r: any) => !query || (typeof r.title === 'string' ? r.title.toLowerCase() : '').includes(typeof query === 'string' ? query.toLowerCase() : ''));
        } catch (error) {
          console.log("Failed to fetch wellness resources:", error instanceof Error ? error.message : String(error));
          // Fallback wellness resources
          results = [
            {
              title: "Mental Health Support for Students",
              description: "Resources and strategies for supporting student mental health and wellbeing",
              url: "https://www.cdc.gov/mentalhealth/",
              category: "Wellness",
              source: "CDC",
              type: "article"
            },
            {
              title: "Stress Management Techniques",
              description: "Practical techniques for managing academic stress and anxiety",
              url: "https://www.cdc.gov/stress/",
              category: "Wellness",
              source: "CDC",
              type: "article"
            }
          ];
        }
      }

      // If no results from external sources, provide fallback educational resources
      if (results.length === 0) {
        results = [
          {
            title: "Interactive Math Learning",
            description: "Engage with mathematics through interactive simulations and real-world applications",
            url: "https://www.khanacademy.org/math",
            category: "Interactive Learning",
            source: "Khan Academy",
            type: "resource"
          },
          {
            title: "Science Experiments at Home",
            description: "Safe and educational science experiments you can do with household materials",
            url: "https://www.sciencebuddies.org/",
            category: "Hands-on Learning",
            source: "Science Buddies",
            type: "resource"
          },
          {
            title: "Reading Comprehension Strategies",
            description: "Improve reading skills with proven strategies and practice exercises",
            url: "https://www.readingrockets.org/",
            category: "Literacy",
            source: "Reading Rockets",
            type: "resource"
          },
          {
            title: "History Through Primary Sources",
            description: "Explore history through original documents, photos, and artifacts",
            url: "https://www.loc.gov/teachers/",
            category: "Social Studies",
            source: "Library of Congress",
            type: "resource"
          }
        ];
      }

      // Add personalized recommendations based on subject and grade level
      if (subject && gradeLevel) {
        const personalizedResources = [
          {
            title: `Personalized ${subject} Learning Path - Grade ${gradeLevel}`,
            description: `Customized learning resources and activities designed specifically for ${gradeLevel} grade ${subject} students.`,
            url: `/learning-paths/${typeof subject === 'string' ? subject.toLowerCase() : ''}/${gradeLevel}`,
            category: "Personalized Learning",
            source: "EduAI",
            type: "learning-path"
          }
        ];
        results.unshift(...personalizedResources);
      }

      // Add default fields for frontend compatibility
      results = results.map((r: any) => ({
        ...r,
        difficulty: r.difficulty || "Intermediate",
        duration: r.duration || "30 minutes",
        rating: r.rating || 4.5,
        reviews: r.reviews || 20
      }));
      res.json({ success: true, resources: results.slice(0, 20) });
    } catch (error) {
      console.error("Resources API error:", error);
      // Return fallback data instead of error
      const fallbackResults = [
        {
          title: "AI-Powered Learning Assistant",
          description: "Get personalized help with your studies using our AI learning companion",
          url: "/ai-buddy",
          category: "AI Learning",
          source: "EduAI",
          type: "ai-tool",
          difficulty: "Beginner",
          duration: "15 minutes",
          rating: 4.8,
          reviews: 150
        },
        {
          title: "Interactive Problem Generator",
          description: "Practice with custom-generated problems tailored to your learning level",
          url: "/problem-generator",
          category: "Practice",
          source: "EduAI",
          type: "practice-tool",
          difficulty: "Intermediate",
          duration: "20 minutes",
          rating: 4.6,
          reviews: 89
        },
        {
          title: "Study Schedule Optimizer",
          description: "AI-powered study planning that adapts to your learning style and goals",
          url: "/study-scheduler",
          category: "Study Planning",
          source: "EduAI",
          type: "planning-tool",
          difficulty: "Beginner",
          duration: "10 minutes",
          rating: 4.7,
          reviews: 203
        }
      ];
      res.json({ success: true, resources: fallbackResults });
    }
  });

  // --- Help Request In-Memory Store ---
  const helpRequests: any[] = [];
  let helpRequestId = 1;

  // Student submits a help request
  app.post("/api/student/:id/help-request", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const { subject, preferredTimes, notes } = req.body;
      if (!subject || !preferredTimes || !Array.isArray(preferredTimes) || preferredTimes.length === 0) {
        return res.status(400).json({ error: "Subject and at least one preferred time are required." });
      }
      const newRequest = {
        id: helpRequestId++,
        studentId,
        subject,
        preferredTimes,
        notes,
        status: "pending",
        scheduledTime: null,
        teacherId: null,
        responseNotes: null,
        createdAt: new Date().toISOString(),
      };
      helpRequests.push(newRequest);
      res.json({ success: true, request: newRequest });
    } catch (error) {
      res.status(500).json({ error: "Failed to submit help request" });
    }
  });

  // Teacher fetches pending help requests
  app.get("/api/teacher/:id/help-requests", async (req, res) => {
    try {
      // Optionally filter by teacher's classes/subjects
      const requests = helpRequests.filter(r => r.status === "pending" || (r.teacherId === parseInt(req.params.id)));
      res.json({ success: true, requests });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch help requests" });
    }
  });

  // Teacher responds to a help request (accept/decline, schedule time)
  app.post("/api/teacher/:id/help-request/:requestId/respond", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.id);
      const requestId = parseInt(req.params.requestId);
      const { action, scheduledTime, responseNotes } = req.body; // action: 'accept' or 'decline'
      const reqIndex = helpRequests.findIndex(r => r.id === requestId);
      if (reqIndex === -1) return res.status(404).json({ error: "Help request not found" });
      if (action === "accept") {
        helpRequests[reqIndex].status = "scheduled";
        helpRequests[reqIndex].scheduledTime = scheduledTime;
        helpRequests[reqIndex].teacherId = teacherId;
        helpRequests[reqIndex].responseNotes = responseNotes || null;
      } else if (action === "decline") {
        helpRequests[reqIndex].status = "declined";
        helpRequests[reqIndex].teacherId = teacherId;
        helpRequests[reqIndex].responseNotes = responseNotes || null;
      } else {
        return res.status(400).json({ error: "Invalid action" });
      }
      res.json({ success: true, request: helpRequests[reqIndex] });
    } catch (error) {
      res.status(500).json({ error: "Failed to respond to help request" });
    }
  });

  // Student learning paths endpoint
  app.get("/api/student/:id/learning-paths", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      
      // Get learning paths from storage
      const learningPaths = await storage.getLearningPathsByStudent(studentId);
      
      res.json({
        success: true,
        learningPaths
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch learning paths" 
      });
    }
  });

  // Student dashboard endpoint with all data
  app.get("/api/student/:id/dashboard", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      
      // Get all student data
      const assignments = await storage.getAssignmentsByStudent(studentId);
      const learningPaths = await storage.getLearningPathsByStudent(studentId);
      const classes = await storage.getClassesByStudent(studentId);
      const achievements = await storage.getAchievementsByStudent(studentId);
      
      res.json({
        success: true,
        assignments: assignments.map(a => ({
          id: a.id,
          title: a.title,
          subject: a.subject,
          description: a.description || "Complete the assigned work",
          dueDate: a.dueDate,
          status: a.status || "pending",
          grade: a.grade,
          completed: a.status === "completed"
        })),
        learningPaths: learningPaths.map(lp => ({
          id: lp.id,
          title: lp.title,
          subject: lp.subject,
          description: lp.description,
          progress: lp.progress || 0,
          totalLessons: lp.totalLessons,
          isActive: lp.isActive
        })),
        classes,
        achievements
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch dashboard data" 
      });
    }
  });

  // Join collaborative challenge endpoint
  app.post("/api/student/:id/join-challenge", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const { challengeId } = req.body;
      
      // In a real app, you'd store this in the database
      // For now, just return success
      res.json({
        success: true,
        message: "Successfully joined challenge"
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to join challenge" 
      });
    }
  });

  // Student assignments endpoint
  app.get("/api/student/:id/assignments", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      
      // Get assignments from storage
      const assignments = await storage.getAssignmentsByStudent(studentId);
      
      // Format assignments for frontend
      const formattedAssignments = assignments.map(assignment => ({
        id: assignment.id,
        title: assignment.title,
        subject: assignment.subject,
        description: assignment.description || "Complete the assigned work",
        dueDate: assignment.dueDate,
        status: assignment.status || "pending",
        grade: assignment.grade,
        completed: assignment.status === "completed"
      }));

      res.json({
        success: true,
        assignments: formattedAssignments
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch assignments" 
      });
    }
  });

  // Student quiz performance endpoint
  app.get("/api/student/:id/quiz-performance", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      
      // Mock quiz performance data - in production, fetch from database
      const quizzes = [
        {
          id: 1,
          subject: "Mathematics",
          title: "Algebra Quiz",
          score: 85,
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 2,
          subject: "English",
          title: "Grammar Quiz",
          score: 92,
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 3,
          subject: "Science",
          title: "Biology Quiz",
          score: 78,
          date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      res.json({
        success: true,
        quizzes
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch quiz performance" 
      });
    }
  });

  // Student progress endpoint
  app.get("/api/student/:id/progress", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      
      // Mock student progress data - in production, fetch from database
      const progress = {
        totalCoins: 1250,
        level: 8,
        experience: 750,
        achievements: [
          "First Quiz Master",
          "Wellness Warrior",
          "Math Explorer",
          "Science Pioneer"
        ],
        recentActivities: [
          "Completed Algebra Quiz",
          "Logged mood for 7 days",
          "Earned 50 EduCoins",
          "Finished Science Assignment"
        ],
        learningStreak: 12,
        subjectPerformance: {
          "Mathematics": 85,
          "English": 92,
          "Science": 78,
          "History": 88
        }
      };

      res.json({
        success: true,
        progress
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch student progress" 
      });
    }
  });

  // Student rewards endpoint
  app.get("/api/student/:id/rewards", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      
      // Mock rewards data - in production, fetch from database
      const rewards = [
        {
          id: "reward-1",
          title: "Complete Math Quiz",
          description: "Score 80% or higher on any math quiz",
          coinAmount: 50,
          category: "academic",
          difficulty: "medium",
          timeRequired: 15,
          personalized: true,
          completed: false,
          recommended: true,
          aiReason: "Based on your recent math performance, this will help reinforce algebra concepts"
        },
        {
          id: "reward-2",
          title: "Wellness Check-in",
          description: "Log your mood for 7 consecutive days",
          coinAmount: 30,
          category: "wellness",
          difficulty: "easy",
          timeRequired: 5,
          personalized: true,
          completed: false,
          recommended: true,
          aiReason: "You've been showing signs of stress, this will help track your emotional well-being"
        },
        {
          id: "reward-3",
          title: "Science Explorer",
          description: "Complete 3 science assignments this week",
          coinAmount: 75,
          category: "academic",
          difficulty: "hard",
          timeRequired: 45,
          personalized: true,
          completed: false,
          recommended: false,
          aiReason: "Your science score is lower than other subjects, but this might be too challenging right now"
        }
      ];

      res.json({
        success: true,
        rewards
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: "Failed to fetch student rewards" 
      });
    }
  });

  // Claim reward endpoint
  app.post("/api/student/:id/claim-reward", async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const { rewardId } = req.body;
      
      // Mock reward claiming - in production, update database
      res.json({
        success: true,
        message: "Reward claimed successfully",
        coinsEarned: 50
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: "Failed to claim reward"
      });
    }
  });

  // Personalized rewards endpoint
  app.post("/api/ai/personalized-rewards", async (req, res) => {
    try {
      const { studentId, progress, currentRewards } = req.body;
      
      // Mock AI-generated personalized rewards - in production, use AI service
      const personalizedRewards = [
        {
          id: "personalized-1",
          title: "Math Master Challenge",
          description: "Complete 5 math problems with 90% accuracy",
          coinAmount: 100,
          category: "academic",
          difficulty: "medium",
          timeRequired: 20,
          personalized: true,
          completed: false,
          recommended: true,
          aiReason: "Your math performance is strong, let's push you to the next level"
        },
        {
          id: "personalized-2",
          title: "Science Recovery Mission",
          description: "Watch 2 science videos and take a quiz",
          coinAmount: 60,
          category: "academic",
          difficulty: "easy",
          timeRequired: 25,
          personalized: true,
          completed: false,
          recommended: true,
          aiReason: "Your science score needs improvement, these videos will help"
        },
        {
          id: "personalized-3",
          title: "Wellness Warrior",
          description: "Complete 3 wellness activities this week",
          coinAmount: 40,
          category: "wellness",
          difficulty: "easy",
          timeRequired: 15,
          personalized: true,
          completed: false,
          recommended: true,
          aiReason: "You've been consistent with wellness activities, keep it up!"
        }
      ];

      const insights = "Based on your learning patterns, I recommend focusing on science improvement while maintaining your strong performance in math. Your wellness streak is impressive!";

      res.json({
        success: true,
        personalizedRewards,
        insights
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: "Failed to generate personalized rewards"
      });
    }
  });

  // Proactive study schedule endpoint
  app.post("/api/ai/proactive-study-schedule", async (req, res) => {
    try {
      const { studentId, assignments, quizPerformance, currentSchedule } = req.body;
      
      // Mock AI-generated schedule - in production, use AI service
      const schedule = [
        {
          id: "session-1",
          subject: "Mathematics",
          duration: 45,
          priority: "high",
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          completed: false,
          quizScore: 85
        },
        {
          id: "session-2",
          subject: "English",
          duration: 30,
          priority: "medium",
          dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          completed: false,
          quizScore: 92
        },
        {
          id: "session-3",
          subject: "Science",
          duration: 60,
          priority: "high",
          dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          completed: false,
          quizScore: 78
        }
      ];

      const insights = "Based on your recent quiz scores, I recommend focusing more time on Science where you scored 78%. Your Math and English scores are strong, so we can allocate less time to those subjects this week.";

      res.json({
        success: true,
        schedule,
        insights
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: "Failed to generate study schedule"
      });
    }
  });

  // Study session completion endpoint
  app.post("/api/ai/study-session-complete", async (req, res) => {
    try {
      const { studentId, sessionId, completedAt } = req.body;
      
      // In production, save completion data to database
      res.json({
        success: true,
        message: "Study session completion logged"
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: "Failed to log study session completion"
      });
    }
  });

  // Generate educational video for a lesson
  app.post("/api/lessons/:id/generate-video", async (req, res) => {
    try {
      const lessonId = parseInt(req.params.id);
      const { lessonData } = req.body;
      
      const result = await generateLessonVideo(lessonId, lessonData);
      
      if (result.success) {
        res.json({
          success: true,
          videoUrl: result.videoUrl,
          prompt: result.prompt,
          message: "Video generation initiated successfully"
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }
    } catch (error) {
      console.error("Error generating lesson video:", error);
      res.status(500).json({
        success: false,
        error: "Failed to generate video"
      });
    }
  });

  // Generate custom educational video
  app.post("/api/videos/generate", async (req, res) => {
    try {
      const { title, subject, gradeLevel, content, learningObjectives, duration } = req.body;
      
      if (!title || !subject || !content) {
        return res.status(400).json({
          success: false,
          error: "Title, subject, and content are required"
        });
      }

      const videoData = {
        title,
        subject,
        gradeLevel: gradeLevel || "Elementary",
        content,
        learningObjectives: learningObjectives || ["Understand the main concepts"],
        duration: duration || 3
      };

      const result = await generateEducationalVideo(videoData);
      
      if (result.success) {
        res.json({
          success: true,
          videoUrl: result.videoUrl,
          prompt: result.prompt,
          message: "Video generation initiated successfully"
        });
      } else {
        res.status(400).json({
          success: false,
          error: result.error
        });
      }
    } catch (error) {
      console.error("Error generating custom video:", error);
      res.status(500).json({
        success: false,
        error: "Failed to generate video"
      });
    }
  });

  // Get video generation status
  app.get("/api/videos/:id/status", async (req, res) => {
    try {
      const videoId = req.params.id;
      
      // In a real implementation, you would check the status from a video processing service
      // For now, return a mock status
      res.json({
        success: true,
        status: "completed", // or "processing", "failed"
        videoUrl: `https://example.com/generated-videos/${videoId}.mp4`,
        progress: 100
      });
    } catch (error) {
      console.error("Error checking video status:", error);
      res.status(500).json({
        success: false,
        error: "Failed to check video status"
      });
    }
  });

  // API Routes
  app.use("/api/auth", authRoutes);
  
// Import and register new route modules
const studentRoutes = require('./routes/student').default;
const teacherRoutes = require('./routes/teacher').default;
const parentRoutes = require('./routes/parent').default;
const dailyChallengeRoutes = require('./routes/daily-challenge').default;
const helpRequestRoutes = require('./routes/help-requests').default;
const educoinsRoutes = require('./routes/educoins').default;
const adaptiveLearningRoutes = require('./routes/adaptive-learning').default;
const personalizedResourcesRoutes = require('./routes/personalized-resources').default;
  
app.use("/api/student", studentRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/parent", parentRoutes);
app.use("/api/daily-challenge", dailyChallengeRoutes);
app.use("/api/help-requests", helpRequestRoutes);
app.use("/api/educoins", educoinsRoutes);
app.use("/api/adaptive-learning", adaptiveLearningRoutes);
app.use("/api/personalized", personalizedResourcesRoutes);

  // Example protected route
  app.get("/api/protected", authenticateToken, (req, res) => {
    res.json({ message: "You are authenticated!", user: (req as any).user });
  });

  // --- Admin Reset Endpoint ---
  app.post("/api/admin/reset", async (req, res) => {
    // Simple admin check: require a special token in the header
    const adminToken = req.headers["x-admin-token"];
    if (adminToken !== process.env.ADMIN_RESET_TOKEN) {
      return res.status(403).json({ error: "Forbidden: Invalid admin token" });
    }
    try {
      // Delete from all user/account-related tables
      await db.execute(`DELETE FROM student_parent_relationships`);
      await db.execute(`DELETE FROM student_teacher_relationships`);
      await db.execute(`DELETE FROM parent_teacher_relationships`);
      await db.execute(`DELETE FROM user_inventory`);
      await db.execute(`DELETE FROM user_avatar`);
      await db.execute(`DELETE FROM user_currency`);
      await db.execute(`DELETE FROM class_enrollments`);
      await db.execute(`DELETE FROM generated_content`);
      await db.execute(`DELETE FROM ai_interactions`);
      await db.execute(`DELETE FROM messages`);
      await db.execute(`DELETE FROM activities`);
      await db.execute(`DELETE FROM wellness_checkins`);
      await db.execute(`DELETE FROM achievements`);
      await db.execute(`DELETE FROM assignments`);
      await db.execute(`DELETE FROM learning_paths`);
      await db.execute(`DELETE FROM classes`);
      await db.execute(`DELETE FROM lesson_content`);
      await db.execute(`DELETE FROM users`);
      res.json({ success: true, message: "All account data reset." });
    } catch (error) {
      console.error("Admin reset error:", error);
      res.status(500).json({ error: "Failed to reset account data" });
    }
  });

  // Mock endpoint for learning content for games
  app.get("/api/student/:id/learning-content", async (req, res) => {
    // Return the same mock data as the frontend fallback
    res.json([
      {
        subject: "Math",
        topics: ["Algebra", "Geometry", "Fractions", "Decimals", "Percentages"],
        vocabulary: ["equation", "variable", "slope", "perimeter", "area", "fraction", "decimal", "percentage", "ratio", "proportion"],
        concepts: ["solving equations", "finding area", "simplifying fractions", "converting decimals", "calculating percentages"]
      },
      {
        subject: "Science",
        topics: ["Biology", "Chemistry", "Physics", "Earth Science"],
        vocabulary: ["molecule", "atom", "cell", "energy", "force", "ecosystem", "chemical reaction", "gravity", "magnetism"],
        concepts: ["cell structure", "chemical reactions", "motion", "ecosystem interactions", "energy conservation"]
      },
      {
        subject: "English",
        topics: ["Grammar", "Literature", "Writing", "Vocabulary"],
        vocabulary: ["metaphor", "simile", "alliteration", "theme", "plot", "character", "setting", "conflict", "resolution"],
        concepts: ["figurative language", "story elements", "essay writing", "grammar rules", "literary analysis"]
      },
      {
        subject: "History",
        topics: ["Ancient Civilizations", "World Wars", "American History", "Geography"],
        vocabulary: ["civilization", "empire", "revolution", "democracy", "monarchy", "colony", "independence", "constitution"],
        concepts: ["cause and effect", "historical timelines", "geographic influence", "cultural development", "political systems"]
      }
    ]);
  });

  // Wellness newspaper-style articles endpoint
  app.get("/api/wellness/articles", (req, res) => {
    res.json({
      success: true,
      articles: [
        {
          id: 1,
          title: "The Power of Mindful Mornings",
          author: "Dr. Jane Wellness",
          date: "2024-05-01",
          summary: "How starting your day with mindfulness can boost your mood and focus.",
          content: `Waking up just 10 minutes earlier to practice mindful breathing or gentle stretching can set a positive tone for your entire day. Research shows that students who start their mornings with intention experience less stress and more motivation. Try a simple breathing exercise or write down three things you're grateful for before breakfast!`,
          image: null
        },
        {
          id: 2,
          title: "Why Laughter Really Is the Best Medicine",
          author: "Wellness News Team",
          date: "2024-05-03",
          summary: "Discover the science behind laughter and its impact on your health.",
          content: `Did you know that laughing releases endorphins, the body's natural feel-good chemicals? Whether it's a funny video, a joke with friends, or a silly pet, finding reasons to laugh each day can lower stress and even strengthen your immune system. Make time for joy!`,
          image: null
        },
        {
          id: 3,
          title: "Screen Time & Sleep: What You Need to Know",
          author: "Sleep Health Journal",
          date: "2024-05-05",
          summary: "Tips for balancing technology use and getting better rest.",
          content: `Too much screen time before bed can make it harder to fall asleep. Experts recommend turning off devices at least 30 minutes before bedtime and reading a book or listening to calming music instead. Good sleep is essential for learning and emotional well-being!`,
          image: null
        },
        {
          id: 4,
          title: "The Friendship Factor",
          author: "Student Wellness Weekly",
          date: "2024-05-07",
          summary: "How positive friendships support your mental health.",
          content: `Having friends you trust and can talk to makes a big difference in how you feel. Supportive friendships help you cope with challenges, celebrate successes, and feel connected. Reach out to someone today—kindness is contagious!`,
          image: null
        }
      ]
    });
  });

  // Daily Challenge Routes
  app.get("/api/daily-challenge/:studentId", async (req, res) => {
    try {
      const { studentId } = req.params;
      const today = new Date().toISOString().split('T')[0];
      
      // Check if challenge already exists for today
      let challenge = await storage.getDailyChallenge(studentId, today);
      
      if (!challenge) {
        // Try to use most recent assignment's questions
        const assignments = await storage.getAssignmentsByStudent(Number(studentId));
        // Sort assignments by createdAt descending, treating null as oldest
        assignments.sort((a, b) => {
          const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return bDate - aDate;
        });
        let usedAssignment = null;
        let assignmentQuestions = null;
        if (assignments.length > 0) {
          usedAssignment = assignments[0];
          // Try to parse questions from description if it is valid JSON with a questions array
          if (usedAssignment && usedAssignment.description) {
            try {
              const desc = JSON.parse(usedAssignment.description);
              if (desc && Array.isArray(desc.questions)) {
                assignmentQuestions = desc.questions;
              }
            } catch (e) {
              // Not JSON, ignore
            }
          }
        }
        let generatedChallenge;
        if (assignmentQuestions && assignmentQuestions.length > 0 && usedAssignment) {
          // Try to extract topic from assignment (from title, description, or topic field)
          let topic = null;
          try {
            const desc = JSON.parse(usedAssignment.description || '{}');
            topic = desc.title || desc.topic || usedAssignment.title || usedAssignment.topic || null;
          } catch (e) {
            topic = usedAssignment.title || usedAssignment.topic || null;
          }
          generatedChallenge = {
            subject: usedAssignment.subject || "General",
            challengeType: "assignment_review",
            content: {
              title: topic || "Assignment Review Challenge",
              description: `Review questions from your most recent assignment${topic ? ` on ${topic}` : ''}.`,
              questions: assignmentQuestions
            },
            learningObjectives: [
              topic ? `Review and reinforce concepts about ${topic}` : "Review and reinforce concepts from your most recent assignment"
            ]
          };
        } else {
          // Fallback to AI-generated challenge
          const studentPerformance = await storage.getStudentPerformance(studentId);
          try {
            generatedChallenge = await generateDailyChallenge(studentPerformance);
          } catch (error) {
            console.error("Error generating daily challenge:", error);
            // Provide fallback challenge when AI fails
            generatedChallenge = {
              subject: "Mathematics",
              challengeType: "math_equation_sprint",
              content: {
                title: "Math Practice",
                description: "Practice basic math skills",
                questions: [
                  {
                    id: "1",
                    question: "What is 5 + 7?",
                    type: "multiple-choice",
                    options: ["10", "11", "12", "13"],
                    correctAnswer: "12",
                    explanation: "5 + 7 = 12",
                    points: 10
                  }
                ]
              },
              learningObjectives: [
                "Practice basic addition",
                "Improve mental math skills",
                "Build confidence in mathematics"
              ]
            };
          }
        }
        // Create challenge in database
        challenge = await storage.createDailyChallenge({
          studentId,
          challengeId: Math.floor(Math.random() * 1000000),
          date: today,
          completed: false,
          eduCoinsEarned: 0,
          subject: generatedChallenge.subject,
          challengeType: generatedChallenge.challengeType,
          content: generatedChallenge.content,
          learningObjectives: generatedChallenge.learningObjectives || [],
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
      
      res.json({ success: true, challenge });
    } catch (error) {
      console.error("Error fetching daily challenge:", error);
      res.status(500).json({ success: false, error: "Failed to fetch daily challenge" });
    }
  });

  app.post("/api/daily-challenge/complete", async (req, res) => {
    try {
      const { studentId, challengeId, score, answers } = req.body;
      
      // Get the challenge
      const challenge = await storage.getDailyChallengeById(challengeId);
      if (!challenge) {
        return res.status(404).json({ success: false, error: "Challenge not found" });
      }
      
      // Calculate reward based on score and challenge type
      const baseReward = challenge.content.rewardCoins || 15;
      const scoreMultiplier = score / 100;
      const finalReward = Math.round(baseReward * scoreMultiplier);
      
      // Create completion record
      const completion = await storage.createChallengeCompletion({
        challengeId,
        studentId,
        completedAt: new Date(),
        score,
        answers,
        rewardClaimed: true,
        eduCoinsEarned: finalReward
      });
      
      // Award EduCoins
      const currentBalance = await storage.getEduCoins(studentId);
      const newBalance = (currentBalance?.balance || 0) + finalReward;
      await storage.updateEduCoins(studentId, newBalance);
      
      // Update challenge status
      await storage.updateDailyChallengeStatus(challengeId, 'completed');
      
      // Get updated streak
      const streak = await storage.getChallengeStreak(studentId);
      
      // Sync with Google Classroom if connected
      try {
        await syncChallengeToGoogleClassroom(studentId, challenge, score, finalReward);
      } catch (error) {
        console.error("Google Classroom sync error:", error);
        // Continue without failing the request
      }
      
      res.json({
        success: true,
        reward: finalReward,
        streak,
        newBalance,
        completion
      });
    } catch (error) {
      console.error("Error completing challenge:", error);
      res.status(500).json({ success: false, error: "Failed to complete challenge" });
    }
  });

  app.get("/api/daily-challenge/streak/:studentId", async (req, res) => {
    try {
      const { studentId } = req.params;
      const streak = await storage.getChallengeStreak(studentId);
      res.json({ success: true, streak });
    } catch (error) {
      console.error("Error fetching streak:", error);
      res.status(500).json({ success: false, error: "Failed to fetch streak" });
    }
  });

  app.get("/api/daily-challenge/history/:studentId", async (req, res) => {
    try {
      const { studentId } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      const history = await storage.getChallengeHistory(studentId, limit);
      res.json({ success: true, history });
    } catch (error) {
      console.error("Error fetching challenge history:", error);
      res.status(500).json({ success: false, error: "Failed to fetch challenge history" });
    }
  });

  app.get("/api/daily-challenge/randomize/:studentId", async (req, res) => {
    try {
      const { studentId } = req.params;
      const today = new Date().toISOString().split('T')[0];
      
      // Get student performance and recent challenges
      const studentPerformance = await storage.getStudentPerformance(studentId);
      const recentChallenges = await storage.getChallengeHistory(studentId, 3);
      
      // Generate new challenge with randomization
      const generatedChallenge = await generateDailyChallenge(
        studentPerformance, 
        undefined, 
        undefined
      );
      
      // Update existing challenge or create new one
      const existingChallenge = await storage.getDailyChallenge(studentId, today);
      if (existingChallenge) {
        await storage.updateDailyChallengeStatus(existingChallenge.id, 'expired');
      }
      
      const newChallenge = await storage.createDailyChallenge({
        studentId,
        challengeId: Math.floor(Math.random() * 1000000),
        date: today,
        completed: false,
        eduCoinsEarned: 0,
        subject: generatedChallenge.subject,
        challengeType: generatedChallenge.challengeType,
        content: generatedChallenge.content,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      res.json({ success: true, challenge: newChallenge });
    } catch (error) {
      console.error("Error randomizing challenge:", error);
      res.status(500).json({ success: false, error: "Failed to randomize challenge" });
    }
  });

  // Google Classroom Integration
  async function syncChallengeToGoogleClassroom(studentId: string, challenge: any, score: number, reward: number) {
    try {
      // Check if student has Google Classroom connected
      const user = await storage.getUser(parseInt(studentId));
      if (!user?.googleClassroomConnected) {
        return; // Skip if not connected
      }
      
      // Create assignment in Google Classroom
      const assignmentData = {
        title: `Daily Challenge: ${challenge.content.title}`,
        description: `Completed ${challenge.content.title} with score: ${score}% and earned ${reward} EduCoins`,
        maxPoints: 100,
        dueDate: new Date().toISOString(),
        materials: [{
          title: "Challenge Details",
          description: challenge.content.description
        }]
      };
      
      // This would integrate with Google Classroom API
      // For now, we'll log the sync attempt
      console.log("Google Classroom sync:", {
        studentId,
        challengeId: challenge.id,
        score,
        reward,
        assignmentData
      });
      
    } catch (error) {
      console.error("Google Classroom sync error:", error);
      throw error;
    }
  }

  app.get("/api/educoins/:studentId", async (req, res) => {
    try {
      const { studentId } = req.params;
      const educoins = await storage.getEduCoins(studentId);
      
      res.json({
        success: true,
        balance: educoins?.balance || 0
      });
    } catch (error) {
      console.error("EduCoins fetch error:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch EduCoins"
      });
    }
  });

  // Secure admin endpoint to update a user's grade level
  app.post("/api/admin/update-grade-level", async (req, res) => {
    const adminSecret = req.headers["x-admin-secret"];
    const expectedSecret = process.env.ADMIN_SECRET || "changeme";
    if (adminSecret !== expectedSecret) {
      return res.status(403).json({ success: false, error: "Forbidden: Invalid admin secret" });
    }
    const { userId, gradeLevel } = req.body;
    if (!userId || !gradeLevel) {
      return res.status(400).json({ success: false, error: "Missing userId or gradeLevel" });
    }
    try {
      const updated = await storage.updateUser(Number(userId), { gradeLevel });
      res.json({ success: true, user: updated });
    } catch (error) {
      res.status(500).json({ success: false, error: "Failed to update grade level" });
    }
  });

  return { httpServer, io };
}