import { Express } from "express";
import { agenticAISystem, type AgentContext } from "./agentic-ai-system";
import multer from "multer";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf" || file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and image files are allowed"));
    }
  },
});

export function registerAgentAPIs(app: Express) {
  // 1. Study Schedule Agent API
  app.post("/api/agents/study-schedule", async (req, res) => {
    try {
      const { userId, userRole, gradeLevel, subjects, learningStyle, preferences } = req.body;
      const { quizResults, assignments, currentSchedule, performanceMetrics } = req.body;

      if (!userId || !userRole) {
        return res.status(400).json({ error: "userId and userRole are required" });
      }

      const context: AgentContext = {
        userId,
        userRole,
        gradeLevel,
        subjects,
        learningStyle,
        preferences
      };

      const result = await agenticAISystem.executeAgent('study-schedule', context, {
        quizResults,
        assignments,
        currentSchedule,
        performanceMetrics
      });

      res.json({
        success: true,
        agentType: 'study-schedule',
        result
      });
    } catch (error) {
      console.error("Study Schedule Agent Error:", error);
      res.status(500).json({ 
        error: "Failed to generate study schedule",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // 2. Lesson Planning Agent API
  app.post("/api/agents/lesson-planning", async (req, res) => {
    try {
      const { userId, userRole, preferences } = req.body;
      const { subject, gradeLevel, curriculumStandards, learningObjectives, studentProfiles, availableResources } = req.body;

      if (!userId || !userRole || !subject || !gradeLevel) {
        return res.status(400).json({ error: "userId, userRole, subject, and gradeLevel are required" });
      }

      const context: AgentContext = {
        userId,
        userRole,
        preferences
      };

      const result = await agenticAISystem.executeAgent('lesson-planning', context, {
        subject,
        gradeLevel,
        curriculumStandards,
        learningObjectives,
        studentProfiles,
        availableResources
      });

      res.json({
        success: true,
        agentType: 'lesson-planning',
        result
      });
    } catch (error) {
      console.error("Lesson Planning Agent Error:", error);
      res.status(500).json({ 
        error: "Failed to generate lesson plan",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // 3. Wellness Agent API
  app.post("/api/agents/wellness", async (req, res) => {
    try {
      const { userId, userRole, gradeLevel, preferences } = req.body;
      const { moodLogs, activityHistory, stressIndicators, preferences: wellnessPreferences } = req.body;

      if (!userId || !userRole) {
        return res.status(400).json({ error: "userId and userRole are required" });
      }

      const context: AgentContext = {
        userId,
        userRole,
        gradeLevel,
        preferences
      };

      const result = await agenticAISystem.executeAgent('wellness', context, {
        moodLogs,
        activityHistory,
        stressIndicators,
        preferences: wellnessPreferences
      });

      res.json({
        success: true,
        agentType: 'wellness',
        result
      });
    } catch (error) {
      console.error("Wellness Agent Error:", error);
      res.status(500).json({ 
        error: "Failed to generate wellness plan",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // 4. EduShop Reward Agent API
  app.post("/api/agents/reward", async (req, res) => {
    try {
      const { userId, userRole, gradeLevel, learningStyle, preferences } = req.body;
      const { userBehavior, achievementHistory, currentBalance, preferences: rewardPreferences } = req.body;

      if (!userId || !userRole) {
        return res.status(400).json({ error: "userId and userRole are required" });
      }

      const context: AgentContext = {
        userId,
        userRole,
        gradeLevel,
        learningStyle,
        preferences
      };

      const result = await agenticAISystem.executeAgent('reward', context, {
        userBehavior,
        achievementHistory,
        currentBalance,
        preferences: rewardPreferences
      });

      res.json({
        success: true,
        agentType: 'reward',
        result
      });
    } catch (error) {
      console.error("Reward Agent Error:", error);
      res.status(500).json({ 
        error: "Failed to generate reward plan",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // 5. Grading Agent API with OCR
  app.post("/api/agents/grading", upload.single('pdf'), async (req, res) => {
    try {
      const { userId, userRole, preferences } = req.body;
      const { answerKey, subject, gradeLevel, studentProfile, teacherPreferences } = req.body;

      if (!userId || !userRole || !req.file) {
        return res.status(400).json({ error: "userId, userRole, and PDF file are required" });
      }

      // Mock OCR extraction - in production, use real OCR service
      const pdfContent = "Mock extracted content from PDF. This would contain the actual student work in production.";

      const context: AgentContext = {
        userId,
        userRole,
        preferences
      };

      const result = await agenticAISystem.executeAgent('grading', context, {
        pdfContent,
        answerKey,
        subject,
        gradeLevel,
        studentProfile,
        teacherPreferences
      });

      res.json({
        success: true,
        agentType: 'grading',
        result
      });
    } catch (error) {
      console.error("Grading Agent Error:", error);
      res.status(500).json({ 
        error: "Failed to grade assignment",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get Agent History API
  app.get("/api/agents/history/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { agentType } = req.query;

      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const history = await agenticAISystem.getAgentHistory(userId, agentType as string);

      res.json({
        success: true,
        history
      });
    } catch (error) {
      console.error("Agent History Error:", error);
      res.status(500).json({ 
        error: "Failed to fetch agent history",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Get Agent Status API
  app.get("/api/agents/status", async (req, res) => {
    try {
      const agentStatus = {
        'study-schedule': 'active',
        'lesson-planning': 'active',
        'wellness': 'active',
        'reward': 'active',
        'grading': 'active'
      };

      res.json({
        success: true,
        agents: agentStatus,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Agent Status Error:", error);
      res.status(500).json({ 
        error: "Failed to get agent status",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Batch Agent Execution API
  app.post("/api/agents/batch", async (req, res) => {
    try {
      const { userId, userRole, agentTypes, context, data } = req.body;

      if (!userId || !userRole || !agentTypes || !Array.isArray(agentTypes)) {
        return res.status(400).json({ error: "userId, userRole, and agentTypes array are required" });
      }

      const results: Record<string, any> = {};
      const errors: Record<string, string> = {};

      for (const agentType of agentTypes) {
        try {
          const result = await agenticAISystem.executeAgent(agentType, context, data[agentType] || {});
          results[agentType] = result;
        } catch (error) {
          errors[agentType] = error instanceof Error ? error.message : "Unknown error";
        }
      }

      res.json({
        success: true,
        results,
        errors: Object.keys(errors).length > 0 ? errors : undefined
      });
    } catch (error) {
      console.error("Batch Agent Error:", error);
      res.status(500).json({ 
        error: "Failed to execute batch agents",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });
} 