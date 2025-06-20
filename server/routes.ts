import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import { 
  insertWellnessCheckinSchema, 
  insertActivitySchema, 
  insertMessageSchema, 
  insertLearningPathSchema,
  insertAssignmentSchema,
  insertUserSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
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

      // Get students requiring attention (mock logic for demo)
      const studentsNeedingHelp = [
        {
          id: 1,
          name: "Emma Thompson",
          issue: "Struggling with quadratic equations",
          performance: "Grade dropped 15% this week"
        },
        {
          id: 2,
          name: "Marcus Williams",
          issue: "Low assignment completion rate",
          performance: "Missing 3 assignments"
        }
      ];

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

  app.post("/api/teacher/:id/assignment", async (req, res) => {
    try {
      const teacherId = parseInt(req.params.id);
      const assignmentData = insertAssignmentSchema.parse({
        ...req.body,
        teacherId
      });
      
      const assignment = await storage.createAssignment(assignmentData);
      res.json(assignment);
    } catch (error) {
      res.status(400).json({ message: "Failed to create assignment" });
    }
  });

  app.post("/api/ai/generate-content", async (req, res) => {
    try {
      const { type, subject, gradeLevel, topic, objectives, duration } = req.body;
      
      // Mock AI response for content generation
      const mockContent = {
        lesson: {
          title: `${topic} - ${subject}`,
          outline: [
            { step: "Introduction", duration: "5 min", description: "Introduce key concepts" },
            { step: "Core Content", duration: "20 min", description: "Detailed explanation with examples" },
            { step: "Interactive Activity", duration: "15 min", description: "Hands-on practice" },
            { step: "Assessment", duration: "5 min", description: "Quick understanding check" }
          ],
          materials: ["Whiteboard", "Handouts", "Digital slides"],
          objectives: objectives?.split('\n') || []
        },
        assignment: {
          title: `${topic} Assignment`,
          instructions: `Complete the following exercises on ${topic}`,
          questions: [
            { type: "multiple-choice", question: `What is the main concept of ${topic}?`, options: ["A", "B", "C", "D"] },
            { type: "short-answer", question: `Explain how ${topic} applies to real-world scenarios.` },
            { type: "problem-solving", question: `Solve the following ${topic} problem step by step.` }
          ],
          rubric: "Graded on accuracy, reasoning, and presentation"
        },
        quiz: {
          title: `${topic} Quiz`,
          questions: [
            { type: "multiple-choice", question: `Which statement about ${topic} is correct?`, options: ["A", "B", "C", "D"], correct: 0 },
            { type: "true-false", question: `${topic} is fundamental to ${subject}.`, correct: true },
            { type: "fill-blank", question: `The key principle of ${topic} is _______.`, answer: "key concept" }
          ],
          timeLimit: 15
        }
      };

      res.json(mockContent[type as keyof typeof mockContent] || { error: "Unknown content type" });
    } catch (error) {
      res.status(400).json({ message: "Failed to generate content" });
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
        math: { grade: "B+", progress: 78 },
        science: { grade: "A-", progress: 89 },
        english: { grade: "B", progress: 72 },
        history: { grade: "A", progress: 92 }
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

  const httpServer = createServer(app);
  return httpServer;
}
