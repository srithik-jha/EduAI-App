import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AIResource {
  title: string;
  description: string;
  keyPoints: string[];
  actionSteps: string[];
  category: string;
}

export interface LearningResource {
  title: string;
  description: string;
  subject: string;
  difficulty: string;
  estimatedTime: string;
  keyTopics: string[];
}

export async function generateParentResource(topic: string): Promise<AIResource> {
  try {
    const prompt = `Generate a comprehensive parent resource guide about "${topic}" for educational support. 
    Provide practical, actionable advice in JSON format with:
    - title: A clear, engaging title
    - description: 2-3 paragraphs explaining the topic and its importance
    - keyPoints: Array of 4-5 key points parents should know
    - actionSteps: Array of 3-4 specific actions parents can take
    - category: The main category this resource belongs to
    
    Focus on evidence-based strategies and practical implementation.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            keyPoints: { 
              type: "array",
              items: { type: "string" }
            },
            actionSteps: {
              type: "array", 
              items: { type: "string" }
            },
            category: { type: "string" }
          },
          required: ["title", "description", "keyPoints", "actionSteps", "category"]
        }
      },
      contents: prompt,
    });

    const result = JSON.parse(response.text || "{}");
    return result as AIResource;
  } catch (error) {
    console.error("Error generating parent resource:", error);
    // Fallback resource
    return {
      title: `Guide to ${topic}`,
      description: `Understanding ${topic} is crucial for supporting your child's educational journey. This resource provides practical strategies and insights to help you navigate this important aspect of your child's development.`,
      keyPoints: [
        "Maintain open communication with your child",
        "Create a supportive learning environment",
        "Stay informed about your child's progress",
        "Collaborate with teachers and school staff"
      ],
      actionSteps: [
        "Schedule regular check-ins with your child",
        "Create dedicated study spaces at home",
        "Attend parent-teacher conferences"
      ],
      category: "General Support"
    };
  }
}

export async function generateLearningResources(subject: string, gradeLevel?: string): Promise<LearningResource[]> {
  try {
    const prompt = `Generate 4 educational learning resources for ${subject}${gradeLevel ? ` at ${gradeLevel} grade level` : ''}. 
    Return as JSON array with each resource containing:
    - title: Engaging resource title
    - description: 2-3 sentences describing the resource and its benefits
    - subject: The subject area
    - difficulty: "Beginner", "Intermediate", or "Advanced"
    - estimatedTime: Time needed (e.g., "30 minutes", "1 hour")
    - keyTopics: Array of 3-4 main topics covered
    
    Focus on diverse, engaging, and educational resources.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              subject: { type: "string" },
              difficulty: { type: "string" },
              estimatedTime: { type: "string" },
              keyTopics: {
                type: "array",
                items: { type: "string" }
              }
            },
            required: ["title", "description", "subject", "difficulty", "estimatedTime", "keyTopics"]
          }
        }
      },
      contents: prompt,
    });

    const result = JSON.parse(response.text || "[]");
    return result as LearningResource[];
  } catch (error) {
    console.error("Error generating learning resources:", error);
    // Fallback resources
    return [
      {
        title: `Interactive ${subject} Learning`,
        description: `Explore ${subject} concepts through interactive activities and visual demonstrations. This resource helps students understand complex topics through hands-on learning.`,
        subject,
        difficulty: "Intermediate",
        estimatedTime: "45 minutes",
        keyTopics: ["Core Concepts", "Problem Solving", "Critical Thinking", "Application"]
      }
    ];
  }
}

export async function generateWellnessContent(type: 'activity' | 'tip' | 'resource'): Promise<any> {
  try {
    let prompt = "";
    let schema = {};

    if (type === 'activity') {
      prompt = `Generate a wellness activity for students. Return JSON with:
      - title: Activity name
      - description: What the activity involves
      - duration: How long it takes
      - benefits: What it helps with
      - instructions: Step-by-step guide (array)`;
      
      schema = {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          duration: { type: "string" },
          benefits: { type: "string" },
          instructions: { type: "array", items: { type: "string" } }
        }
      };
    } else if (type === 'tip') {
      prompt = `Generate a wellness tip for students. Return JSON with:
      - title: Tip title
      - content: The actual tip (1-2 sentences)
      - category: Type of wellness (mental, physical, emotional, academic)`;
      
      schema = {
        type: "object", 
        properties: {
          title: { type: "string" },
          content: { type: "string" },
          category: { type: "string" }
        }
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      },
      contents: prompt,
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error generating wellness content:", error);
    return null;
  }
}

export async function generateArticle(topic: string, audience: 'student' | 'parent' = 'student'): Promise<{
  title: string;
  content: string;
  readingTime: string;
}> {
  const prompt = audience === 'student' 
    ? `Write a comprehensive, engaging article about "${topic}" for students. The article should be educational, age-appropriate, and include practical tips they can apply in their learning journey. Format it with clear sections and make it around 800-1000 words. Include an introduction, main content with subheadings, and a conclusion with actionable takeaways.`
    : `Write a detailed, informative article about "${topic}" for parents supporting their children's education. The article should provide practical advice, research-backed strategies, and actionable steps parents can take. Format it with clear sections and make it around 800-1000 words. Include an introduction, main content with subheadings, and a conclusion with key takeaways.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const content = response.text || "Unable to generate article content at this time.";
    const wordCount = content.split(' ').length;
    const readingTime = `${Math.ceil(wordCount / 200)} min read`;

    return {
      title: topic,
      content,
      readingTime
    };
  } catch (error) {
    console.error(`Error generating article for ${topic}:`, error);
    return {
      title: topic,
      content: "Unable to generate article content at this time. Please try again later.",
      readingTime: "2 min read"
    };
  }
}

export interface AssignmentQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';
  options?: string[];
  correctAnswer?: string | number;
  points: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  source?: string;
}

export interface GeneratedAssignment {
  title: string;
  subject: string;
  description: string;
  questions: AssignmentQuestion[];
  totalPoints: number;
  estimatedTime: string;
  instructions: string;
}

export async function generateAssignment(
  title: string, 
  subject: string, 
  description: string,
  questionCount: number = 10
): Promise<GeneratedAssignment> {
  try {
    const prompt = `Generate a comprehensive assignment about "${title}" in ${subject} based on the description: "${description}".

Create exactly ${questionCount} questions that test different levels of understanding. Include a mix of:
- Multiple choice questions (60%)
- True/false questions (20%) 
- Short answer questions (20%)

For each question, research and include current, real-world examples and up-to-date information from reliable educational sources.

Return as JSON with this structure:
{
  "title": "Assignment title",
  "subject": "Subject area", 
  "description": "Brief description",
  "instructions": "Clear instructions for students",
  "estimatedTime": "Estimated completion time",
  "totalPoints": "Total points possible",
  "questions": [
    {
      "id": "unique_id",
      "question": "Question text with real-world context",
      "type": "multiple-choice|true-false|short-answer",
      "options": ["option1", "option2", "option3", "option4"] (for multiple choice),
      "correctAnswer": "correct answer or index",
      "points": "point value",
      "explanation": "Detailed explanation with sources",
      "difficulty": "easy|medium|hard",
      "source": "Educational source or real-world example"
    }
  ]
}

Make questions engaging, current, and relevant to real-world applications. Include diverse examples and scenarios.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            title: { type: "string" },
            subject: { type: "string" },
            description: { type: "string" },
            instructions: { type: "string" },
            estimatedTime: { type: "string" },
            totalPoints: { type: "number" },
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  question: { type: "string" },
                  type: { type: "string" },
                  options: { 
                    type: "array",
                    items: { type: "string" }
                  },
                  correctAnswer: { type: ["string", "number"] },
                  points: { type: "number" },
                  explanation: { type: "string" },
                  difficulty: { type: "string" },
                  source: { type: "string" }
                },
                required: ["id", "question", "type", "points", "explanation", "difficulty"]
              }
            }
          },
          required: ["title", "subject", "description", "instructions", "estimatedTime", "totalPoints", "questions"]
        }
      },
      contents: prompt,
    });

    const result = JSON.parse(response.text || "{}");
    return result as GeneratedAssignment;
  } catch (error) {
    console.error("Error generating assignment:", error);
    
    // Fallback assignment with multiple questions (minimum 10)
    const fallbackQuestions = [];
    const minQuestionCount = Math.max(questionCount, 10);
    
    for (let i = 0; i < minQuestionCount; i++) {
      if (i < 6) {
        // Multiple choice questions (60%)
        const mcQuestions = [
          `Which of the following best describes a key concept in ${title}?`,
          `What is the primary application of ${title} in ${subject}?`,
          `Which strategy is most effective when working with ${title}?`,
          `How does ${title} relate to other concepts in ${subject}?`,
          `What is the main benefit of understanding ${title}?`,
          `Which example best demonstrates ${title} principles?`
        ];
        
        fallbackQuestions.push({
          id: `q${i + 1}`,
          question: mcQuestions[i] || `Which statement about ${title} is most accurate?`,
          type: "multiple-choice",
          options: [
            `The fundamental principle underlying ${subject}`,
            `A basic application of ${title} concepts`,
            `An advanced technique requiring mastery`,
            `A supporting concept that aids understanding`
          ],
          correctAnswer: 0,
          points: 10,
          explanation: `This question tests your understanding of core concepts in ${subject}.`,
          difficulty: i < 2 ? "easy" : i < 4 ? "medium" : "hard",
          source: "Educational curriculum standards"
        });
      } else if (i < 8) {
        // True/false questions (20%)
        const tfQuestions = [
          `${title} concepts can be applied to solve real-world problems.`,
          `Understanding ${title} is essential for mastering ${subject}.`
        ];
        
        fallbackQuestions.push({
          id: `q${i + 1}`,
          question: tfQuestions[(i - 6) % tfQuestions.length],
          type: "true-false",
          options: ["True", "False"],
          correctAnswer: 0,
          points: 5,
          explanation: `${title} is designed to help students apply theoretical knowledge to practical situations.`,
          difficulty: "easy",
          source: "Educational curriculum standards"
        });
      } else {
        // Short answer questions (20%)
        const saQuestions = [
          `Explain how you would apply ${title} concepts to solve a problem in your daily life. Provide a specific example.`,
          `Describe the connection between ${title} and other topics you've studied in ${subject}.`,
          `What challenges might you face when learning ${title}, and how would you overcome them?`,
          `Create a real-world scenario where ${title} knowledge would be essential.`
        ];
        
        fallbackQuestions.push({
          id: `q${i + 1}`,
          question: saQuestions[(i - 8) % saQuestions.length],
          type: "short-answer",
          correctAnswer: `Students should provide a clear example showing understanding of ${title} concepts applied to real situations.`,
          points: 15,
          explanation: `This question assesses your ability to connect ${title} concepts to real-world applications.`,
          difficulty: "medium",
          source: "Educational curriculum standards"
        });
      }
    }

    return {
      title,
      subject,
      description,
      instructions: `Complete this ${title} assignment to demonstrate your understanding of ${subject} concepts. Read each question carefully and show your work where applicable.`,
      estimatedTime: "45 minutes",
      totalPoints: fallbackQuestions.reduce((sum, q) => sum + q.points, 0),
      questions: fallbackQuestions
    };
  }
}