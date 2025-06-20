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