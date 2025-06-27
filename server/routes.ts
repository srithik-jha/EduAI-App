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
  insertUserSchema,
  insertAiInteractionSchema,
  insertGeneratedContentSchema,
  insertClassSchema
} from "@shared/schema";
import { generateParentResource, generateLearningResources, generateWellnessContent, generateArticle, generateAssignment } from "./ai-service";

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

      // Get intelligent AI response using OpenAI
      const response = await generateIntelligentAIResponse(question);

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

  async function generateIntelligentAIResponse(question: string): Promise<string> {
    try {
      // Import OpenAI here to avoid issues if not available
      const OpenAI = (await import('openai')).default;
      const openai = new OpenAI({ 
        apiKey: process.env.OPENAI_API_KEY 
      });

      const completion = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are an intelligent AI tutor for students. You should:
- Provide clear, educational explanations appropriate for students
- Break down complex concepts into understandable parts
- Use examples and analogies when helpful
- Encourage learning and critical thinking
- Be supportive and patient
- Ask follow-up questions to ensure understanding
- Keep responses concise but thorough (aim for 2-4 sentences)
- Adapt your language to be accessible for students`
          },
          {
            role: "user",
            content: question
          }
        ],
        max_tokens: 300,
        temperature: 0.7
      });

      return completion.choices[0].message.content || "I apologize, but I'm having trouble processing your question right now. Could you try rephrasing it?";
    } catch (error) {
      console.error("OpenAI API error:", error);
      // Fallback to basic response if OpenAI fails
      return generateBasicFallbackResponse(question);
    }
  }

  function generateBasicFallbackResponse(question: string): string {
    const lowerQuestion = question.toLowerCase();

    // Greetings
    if (lowerQuestion.includes('hello') || lowerQuestion.includes('hi') || lowerQuestion.includes('hey')) {
      return "Hello! I'm your AI learning assistant. I can help you with math, science, English, history, and many other subjects. What would you like to explore today?";
    }

    // Math topics
    if (lowerQuestion.includes('math') || lowerQuestion.includes('algebra') || lowerQuestion.includes('geometry') || lowerQuestion.includes('calculus')) {
      if (lowerQuestion.includes('equation')) {
        return "Equations are mathematical statements that show two expressions are equal. For example, 2x + 5 = 13. To solve this, we subtract 5 from both sides (2x = 8), then divide by 2 (x = 4). What specific type of equation are you working with?";
      }
      if (lowerQuestion.includes('fraction')) {
        return "Fractions represent parts of a whole. The top number (numerator) tells us how many parts we have, and the bottom number (denominator) tells us how many parts we have, and the bottom number (denominator) tells us how many parts make up the whole. For example, 3/4 means 3 out of 4 equal parts. What would you like to know about fractions?";
      }
      return "Math builds logical thinking skills! Whether you're working with numbers, patterns, or problem-solving, I can help break down concepts step by step. What specific math topic are you studying?";
    }

    // Science topics
    if (lowerQuestion.includes('science') || lowerQuestion.includes('chemistry') || lowerQuestion.includes('physics') || lowerQuestion.includes('biology')) {
      if (lowerQuestion.includes('photosynthesis')) {
        return "Photosynthesis is how plants make their own food using sunlight, water, and carbon dioxide. The process happens in chloroplasts and produces glucose (sugar) and oxygen. The simple equation is: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. What aspect of photosynthesis interests you most?";
      }
      if (lowerQuestion.includes('gravity') || lowerQuestion.includes('force')) {
        return "Gravity is a fundamental force that attracts objects with mass toward each other. On Earth, gravity pulls everything toward the center at about 9.8 m/s². This is why objects fall down and why we stay on the ground! What would you like to explore about forces?";
      }
      return "Science helps us understand the natural world through observation and experimentation. Whether it's chemistry reactions, physics principles, or biological processes, I can explain concepts with real-world examples. What science topic are you curious about?";
    }

    // English/Language Arts
    if (lowerQuestion.includes('english') || lowerQuestion.includes('writing') || lowerQuestion.includes('essay') || lowerQuestion.includes('grammar')) {
      if (lowerQuestion.includes('essay')) {
        return "A good essay has three main parts: introduction (hook + thesis), body paragraphs (evidence + analysis), and conclusion (summary + final thoughts). Start with an outline to organize your ideas before writing. What type of essay are you working on?";
      }
      return "Strong writing skills help you express ideas clearly and persuasively. Whether you're working on grammar, vocabulary, creative writing, or essay structure, I can provide guidance and examples. What writing challenge are you facing?";
    }

    // History
    if (lowerQuestion.includes('history') || lowerQuestion.includes('war') || lowerQuestion.includes('ancient') || lowerQuestion.includes('revolution')) {
      return "History teaches us about past events, cultures, and civilizations to help us understand the present. Every historical event has causes, effects, and lasting impacts on society. What historical period or event would you like to explore?";
    }

    // Study skills
    if (lowerQuestion.includes('study') || lowerQuestion.includes('homework') || lowerQuestion.includes('test') || lowerQuestion.includes('exam')) {
      return "Effective studying involves active learning: summarize key points, create flashcards, practice problems, and teach concepts to someone else. Break large topics into smaller chunks and review regularly rather than cramming. What subject are you preparing for?";
    }

    // Default response with more specific guidance
    return "I'm here to help you learn! I can assist with:\n\n📚 Math (equations, fractions, geometry, algebra)\n🔬 Science (physics, chemistry, biology)\n✍️ English (writing, grammar, essays)\n📜 History (events, civilizations, causes & effects)\n📖 Study skills (homework strategies, test prep)\n\nWhat specific topic or question can I help you with today?";
  }

  // Wellness check-ins
  app.get("/api/wellness/checkins", async (req, res) => {
    try {
      // For demo purposes, use student ID 1 since we don't have proper session management
      const userId = 1;

      const checkins = await storage.getWellnessCheckinsByStudent(userId);
      res.json(checkins);
    } catch (error) {
      console.error("Error getting wellness checkins:", error);
      res.status(500).json({ error: "Failed to get wellness checkins" });
    }
  });

  app.post("/api/wellness/checkin", async (req, res) => {
    try {
      // For demo purposes, use student ID 1 since we don't have proper session management
      const userId = 1;

      const { mood, stressLevel, energyLevel, notes } = req.body;
      const checkinData = { 
        studentId: userId,
        mood,
        stressLevel,
        energyLevel,
        notes 
      };

      const checkin = await storage.createWellnessCheckin(checkinData);
      res.json(checkin);
    } catch (error) {
      console.error("Error creating wellness checkin:", error);
      res.status(500).json({ error: "Failed to create wellness checkin" });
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
      res.json(content);
    } catch (error) {
      console.error("Wellness content generation error:", error);
      res.status(500).json({ error: "Failed to generate wellness content" });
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
    try {
      const { topic } = req.params;
      const { audience = 'student' } = req.query;
      const { generateArticle } = await import("./ai-service.js");
      const article = await generateArticle(topic, audience as 'student' | 'parent');
      res.json(article);
    } catch (error) {
      console.error("Article generation error:", error);
      res.status(500).json({ error: "Failed to generate article" });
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
      const { classId, senderId, content, title } = req.body;

      const announcement = await storage.createAnnouncement(
        classId, 
        senderId, 
        `${title ? title + ': ' : ''}${content}`
      );

      res.json(announcement);
    } catch (error) {
      console.error("Announcement creation error:", error);
      res.status(500).json({ error: "Failed to create announcement" });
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
        const assignment = await generateAssignment(title, subject, description, 10);
      } catch (error) {
        console.log("AI generation failed, using fallback:", error.message);
        assignment = null;
      }

      console.log("Generated assignment with", assignment?.questions?.length || 0, "questions");

      // Always provide a valid fallback assignment if AI generation fails or returns invalid data
      if (!assignment || !assignment.questions || assignment.questions.length === 0) {
        console.log("Creating fallback assignment");
        const fallbackQuestions = [];

        // Generate at least 10 questions
        for (let i = 0; i < 10; i++) {
          if (i < 6) {
            // Multiple choice questions (60%)
            const mcQuestions = [
              `What is the main concept behind ${title}?`,
              `Which principle best describes ${title} in ${subject}?`,
              `How does ${title} apply to real-world situations?`,
              `What is the primary goal when learning ${title}?`,
              `Which approach is most effective for ${title} problems?`,
              `What makes ${title} important in ${subject}?`
            ];

            fallbackQuestions.push({
              id: `q${i + 1}`,
              question: mcQuestions[i],
              type: "multiple-choice",
              options: [
                `The fundamental principle of ${subject}`,
                `A secondary concept in ${subject}`,
                `An advanced application requiring expertise`,
                `A basic definition with limited scope`
              ],
              correctAnswer: 0,
              points: 10,
              explanation: `This question tests your understanding of core concepts in ${subject}.`,
              difficulty: i < 2 ? "easy" : i < 4 ? "medium" : "hard",
              source: "Educational standards"
            });
          } else if (i < 8) {
            // True/false questions (20%)
            const tfQuestions = [
              `${title} concepts are important for understanding ${subject}.`,
              `Students can apply ${title} knowledge to solve practical problems.`
            ];

            fallbackQuestions.push({
              id: `q${i + 1}`,
              question: tfQuestions[i - 6],
              type: "true-false",
              options: ["True", "False"],
              correctAnswer: 0,
              points: 5,
              explanation: `${title} forms a foundation for ${subject} understanding.`,
              difficulty: "easy",
              source: "Educational standards"
            });
          } else {
            // Short answer questions (20%)
            const saQuestions = [
              `Explain how you would apply ${title} concepts to solve a real-world problem.`,
              `Describe a situation where ${title} knowledge would be essential.`
            ];

            fallbackQuestions.push({
              id: `q${i + 1}`,
              question: saQuestions[i - 8],
              type: "short-answer",
              correctAnswer: `Students should demonstrate understanding of ${title} by providing practical examples and clear explanations.`,
              points: 15,
              explanation: `This question assesses your ability to apply ${title} concepts to real situations.`,
              difficulty: "medium",
              source: "Educational standards"
            });
          }
        }

        const fallbackAssignment = {
          title,
          subject,
          description,
          instructions: `Complete this ${title} assignment to demonstrate your understanding of ${subject} concepts. Read each question carefully and provide thoughtful answers.`,
          estimatedTime: "45-60 minutes",
          totalPoints: fallbackQuestions.reduce((sum, q) => sum + q.points, 0),
          questions: fallbackQuestions
        };

        console.log("Sending fallback assignment with", fallbackAssignment.questions.length, "questions");
        return res.json(fallbackAssignment);
      }

      console.log("Sending AI-generated assignment with", assignment.questions.length, "questions");
      res.json(assignment);
    } catch (error) {
      console.error("Assignment generation route error:", error);
      res.status(500).json({ error: "Failed to generate assignment" });
    }
  });

  // Test endpoint
  app.get("/api/test", (req, res) => {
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

  const httpServer = createServer(app);
  return httpServer;
}