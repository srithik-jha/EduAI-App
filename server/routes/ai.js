const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Proactive Study Schedule Agent
router.post('/proactive-study-schedule', async (req, res) => {
  try {
    const { studentId, assignments, quizPerformance, currentSchedule } = req.body;
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    As an AI study coach, analyze the following student data and create a proactive study schedule:
    
    Student ID: ${studentId}
    Current Assignments: ${JSON.stringify(assignments)}
    Quiz Performance: ${JSON.stringify(quizPerformance)}
    Current Schedule: ${JSON.stringify(currentSchedule)}
    
    Create a personalized study schedule that:
    1. Prioritizes assignments based on due dates and difficulty
    2. Allocates more time to subjects where the student is struggling (based on quiz scores)
    3. Includes breaks and wellness activities
    4. Adapts to the student's learning patterns
    
    Return a JSON response with:
    {
      "schedule": [
        {
          "id": "unique_id",
          "subject": "subject_name",
          "duration": minutes,
          "priority": "high|medium|low",
          "dueDate": "YYYY-MM-DD",
          "completed": false,
          "quizScore": recent_quiz_score_if_available
        }
      ],
      "insights": "AI insights about the student's learning patterns and recommendations"
    }
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse the JSON response
    const scheduleData = JSON.parse(text);
    
    res.json({
      success: true,
      schedule: scheduleData.schedule,
      insights: scheduleData.insights
    });
  } catch (error) {
    console.error('Error generating study schedule:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate study schedule'
    });
  }
});

// Lesson Planning Agent
router.post('/generate-lesson-plan', async (req, res) => {
  try {
    const { teacherId, title, subject, gradeLevel, duration, topic, learningObjectives, studentCount, specialNeeds, previousKnowledge } = req.body;
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    As an AI curriculum specialist, create a comprehensive lesson plan for:
    
    Title: ${title}
    Subject: ${subject}
    Grade Level: ${gradeLevel}
    Duration: ${duration} minutes
    Topic: ${topic}
    Learning Objectives: ${learningObjectives}
    Student Count: ${studentCount}
    Special Needs: ${specialNeeds}
    Prerequisite Knowledge: ${previousKnowledge}
    
    Create a detailed lesson plan that includes:
    1. Clear learning objectives aligned with state standards
    2. Engaging activities for different learning styles
    3. Assessment strategies
    4. Materials needed
    5. Time allocation for each activity
    6. Differentiation strategies
    
    Return a JSON response with:
    {
      "lessonPlan": {
        "id": "unique_id",
        "title": "lesson_title",
        "subject": "subject",
        "gradeLevel": "grade",
        "duration": minutes,
        "objectives": ["objective1", "objective2"],
        "activities": [
          {
            "id": "activity_id",
            "title": "activity_title",
            "description": "description",
            "duration": minutes,
            "type": "lecture|group-work|individual|assessment|game",
            "materials": ["material1", "material2"]
          }
        ],
        "assessments": [
          {
            "id": "assessment_id",
            "title": "assessment_title",
            "type": "quiz|project|presentation|discussion",
            "criteria": ["criterion1", "criterion2"]
          }
        ],
        "standards": ["standard1", "standard2"],
        "materials": ["material1", "material2"],
        "createdAt": "timestamp",
        "status": "draft"
      }
    }
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const lessonData = JSON.parse(text);
    
    res.json({
      success: true,
      lessonPlan: lessonData.lessonPlan
    });
  } catch (error) {
    console.error('Error generating lesson plan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate lesson plan'
    });
  }
});

// Wellness Agent
router.post('/wellness-recommendations', async (req, res) => {
  try {
    const { studentId, moodLogs, currentActivities } = req.body;
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    As an AI wellness coach, analyze the student's mood patterns and suggest personalized wellness activities:
    
    Student ID: ${studentId}
    Mood Logs: ${JSON.stringify(moodLogs)}
    Current Activities: ${JSON.stringify(currentActivities)}
    
    Analyze the mood patterns and suggest wellness activities that:
    1. Address the student's current emotional state
    2. Build healthy habits
    3. Improve overall well-being
    4. Are age-appropriate and engaging
    
    Return a JSON response with:
    {
      "activities": [
        {
          "id": "activity_id",
          "title": "activity_title",
          "description": "description",
          "category": "physical|mental|social|creative|mindfulness",
          "duration": minutes,
          "energyLevel": "low|medium|high",
          "moodBoost": 1-10,
          "stressReduction": 1-10,
          "completed": false,
          "recommended": true
        }
      ],
      "insights": "AI insights about the student's wellness patterns and recommendations"
    }
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const wellnessData = JSON.parse(text);
    
    res.json({
      success: true,
      activities: wellnessData.activities,
      insights: wellnessData.insights
    });
  } catch (error) {
    console.error('Error generating wellness recommendations:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate wellness recommendations'
    });
  }
});

// EduShop Reward Agent
router.post('/personalized-rewards', async (req, res) => {
  try {
    const { studentId, progress, currentRewards } = req.body;
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    As an AI reward system specialist, create personalized EduCoin rewards for a student:
    
    Student ID: ${studentId}
    Progress: ${JSON.stringify(progress)}
    Current Rewards: ${JSON.stringify(currentRewards)}
    
    Create personalized rewards that:
    1. Motivate the student based on their interests and progress
    2. Address areas where they need improvement
    3. Celebrate their achievements
    4. Encourage healthy learning habits
    
    Return a JSON response with:
    {
      "personalizedRewards": [
        {
          "id": "reward_id",
          "title": "reward_title",
          "description": "description",
          "coinAmount": coins,
          "category": "academic|behavior|participation|achievement|wellness",
          "difficulty": "easy|medium|hard",
          "timeRequired": minutes,
          "personalized": true,
          "completed": false,
          "recommended": true,
          "aiReason": "Why this reward is recommended for this student"
        }
      ],
      "insights": "AI insights about the student's motivation patterns and reward preferences"
    }
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const rewardData = JSON.parse(text);
    
    res.json({
      success: true,
      personalizedRewards: rewardData.personalizedRewards,
      insights: rewardData.insights
    });
  } catch (error) {
    console.error('Error generating personalized rewards:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate personalized rewards'
    });
  }
});

// Grading Agent with OCR
router.post('/grade-assignment', upload.single('file'), async (req, res) => {
  try {
    const { teacherId, preferences } = req.body;
    const file = req.file;
    
    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro-vision" });
    
    // Convert file to base64 for Gemini Vision
    const base64Image = file.buffer.toString('base64');
    
    const prompt = `
    As an AI grading assistant, analyze this student assignment and provide:
    
    Teacher Preferences: ${preferences}
    
    1. Grade the assignment (0-100)
    2. Provide detailed feedback
    3. Create a rubric with specific criteria
    4. Identify areas for improvement
    5. Suggest next steps
    
    Be ${preferences.gradingStyle} in your approach and use a ${preferences.feedbackTone} tone.
    
    Return a JSON response with:
    {
      "gradedAssignment": {
        "id": "assignment_id",
        "studentName": "student_name",
        "subject": "subject",
        "assignmentTitle": "title",
        "submittedAt": "timestamp",
        "grade": 0-100,
        "feedback": "detailed_feedback",
        "rubric": [
          {
            "criterion": "criterion_name",
            "maxPoints": points,
            "earnedPoints": points,
            "feedback": "criterion_feedback"
          }
        ],
        "aiInsights": "AI insights about the assignment",
        "teacherNotes": "",
        "status": "graded"
      }
    }
    `;
    
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: file.mimetype
        }
      }
    ]);
    
    const response = await result.response;
    const text = response.text();
    
    const gradingData = JSON.parse(text);
    
    res.json({
      success: true,
      gradedAssignment: gradingData.gradedAssignment
    });
  } catch (error) {
    console.error('Error grading assignment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to grade assignment'
    });
  }
});

// Generate Feedback
router.post('/generate-feedback', async (req, res) => {
  try {
    const { assignmentId, teacherPreferences, currentFeedback } = req.body;
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `
    As an AI feedback specialist, generate personalized feedback for a student assignment:
    
    Assignment ID: ${assignmentId}
    Teacher Preferences: ${JSON.stringify(teacherPreferences)}
    Current Feedback: ${currentFeedback}
    
    Generate feedback that is:
    - ${teacherPreferences.gradingStyle}
    - Uses a ${teacherPreferences.feedbackTone} tone
    - Focuses on ${teacherPreferences.rubricFocus}
    - Encourages growth and improvement
    
    Return a JSON response with:
    {
      "feedback": "personalized_feedback_text",
      "insights": "AI insights about the student's work and learning patterns"
    }
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const feedbackData = JSON.parse(text);
    
    res.json({
      success: true,
      feedback: feedbackData.feedback,
      insights: feedbackData.insights
    });
  } catch (error) {
    console.error('Error generating feedback:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate feedback'
    });
  }
});

// Study Session Complete
router.post('/study-session-complete', async (req, res) => {
  try {
    const { studentId, sessionId, completedAt } = req.body;
    
    // Log completion for future AI optimization
    // This could be stored in a database for pattern analysis
    
    res.json({
      success: true,
      message: 'Study session completion logged'
    });
  } catch (error) {
    console.error('Error logging study session:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to log study session'
    });
  }
});

// Wellness Activity Complete
router.post('/wellness-activity-complete', async (req, res) => {
  try {
    const { studentId, activityId, completedAt } = req.body;
    
    // Log completion for future AI optimization
    
    res.json({
      success: true,
      message: 'Wellness activity completion logged'
    });
  } catch (error) {
    console.error('Error logging wellness activity:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to log wellness activity'
    });
  }
});

module.exports = router; 