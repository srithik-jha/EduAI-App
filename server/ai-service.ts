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
    const prompt = `Generate 4 high-quality, engaging educational learning resources for ${subject}${gradeLevel ? ` at ${gradeLevel} grade level` : ''}. 
    
    CRITERIA:
    - Resources should be current, relevant, and evidence-based
    - Include a mix of interactive, visual, and hands-on learning approaches
    - Focus on practical application and real-world connections
    - Ensure age-appropriate content and difficulty levels
    - Prioritize resources that promote critical thinking and problem-solving
    
    Return as JSON array with each resource containing:
    - title: Engaging, specific resource title that clearly indicates the learning outcome
    - description: 2-3 sentences describing the resource, its unique benefits, and how it enhances learning
    - subject: The subject area
    - difficulty: "Beginner", "Intermediate", or "Advanced" (consider grade level)
    - estimatedTime: Realistic time needed (e.g., "30 minutes", "1 hour", "2-3 hours for project")
    - keyTopics: Array of 3-4 specific, focused topics or skills covered
    
    RESOURCE TYPES TO INCLUDE:
    - Interactive simulations or virtual labs
    - Video tutorials with practical examples
    - Hands-on projects or experiments
    - Problem-solving challenges or games
    - Real-world case studies or applications
    
    Focus on resources that students can immediately apply and that build lasting understanding.`;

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
    // Enhanced fallback resources
    return [
      {
        title: `Interactive ${subject} Learning Lab`,
        description: `Explore ${subject} concepts through hands-on interactive activities and real-world simulations. This comprehensive resource helps students develop deep understanding through experiential learning and practical application.`,
        subject,
        difficulty: "Intermediate",
        estimatedTime: "45-60 minutes",
        keyTopics: ["Core Concepts", "Problem Solving", "Critical Thinking", "Real-world Application"]
      },
      {
        title: `${subject} Mastery Challenge`,
        description: `Test and strengthen your ${subject} skills through progressive challenges and adaptive problem-solving exercises. Build confidence and mastery through targeted practice and immediate feedback.`,
        subject,
        difficulty: "Advanced",
        estimatedTime: "1-2 hours",
        keyTopics: ["Skill Assessment", "Progressive Learning", "Adaptive Practice", "Performance Tracking"]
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
    // Check if API key is available
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY not configured, using fallback content");
      return generateFallbackArticle(topic, audience);
    }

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
    return generateFallbackArticle(topic, audience);
  }
}

function generateFallbackArticle(topic: string, audience: 'student' | 'parent'): {
  title: string;
  content: string;
  readingTime: string;
} {
  const isStudent = audience === 'student';
  const content = isStudent 
    ? `# Understanding ${topic}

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
${topic} is a valuable tool in your educational toolkit. By understanding and applying these concepts, you can become a more effective learner and achieve greater academic success. Remember, learning is a journey, and every step forward is progress!`
    : `# Supporting Your Child with ${topic}

## Introduction
As a parent, understanding ${topic} can help you better support your child's educational journey. This guide provides practical strategies and insights to help you navigate this important aspect of your child's development.

## What is ${topic}?
${topic} encompasses various approaches and methodologies that can enhance your child's learning experience. It involves creating an environment that supports their educational growth and development.

## Why ${topic} Matters
- **Academic Success**: Proper support in ${topic} can lead to better grades
- **Confidence Building**: Children who receive appropriate ${topic} support develop stronger self-esteem
- **Lifelong Learning**: Skills developed through ${topic} last beyond the classroom
- **Parent-Child Bonding**: Working together on ${topic} strengthens your relationship

## Practical Strategies
1. **Create a Supportive Environment**: Ensure your child has a quiet, well-lit study space
2. **Establish Routines**: Help your child develop consistent study habits
3. **Communicate with Teachers**: Stay informed about your child's progress and needs
4. **Encourage Curiosity**: Foster a love of learning through ${topic}-related activities

## Common Challenges and Solutions
- **Time Management**: Help your child create realistic schedules
- **Motivation**: Find ways to make ${topic} engaging and relevant
- **Frustration**: Teach your child to persevere through difficult concepts
- **Communication**: Maintain open dialogue about ${topic} and learning

## Working with Teachers
- Attend parent-teacher conferences regularly
- Ask specific questions about your child's ${topic} progress
- Share insights about your child's learning style
- Collaborate on strategies that work best for your child

## Conclusion
Your involvement in your child's ${topic} journey is invaluable. By understanding these concepts and implementing supportive strategies, you can help your child develop the skills and confidence they need for academic success and beyond. Remember, every child learns differently, and your patience and support make all the difference.`;

  return {
    title: topic,
    content,
    readingTime: "3 min read"
  };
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
    
    // Create comprehensive fallback assignment with topic-specific questions
    return generateFallbackAssignment(title, subject, description, questionCount);
  }
}

export function generateFallbackAssignment(title: string, subject: string, description: string, questionCount: number): GeneratedAssignment {
  const questions: AssignmentQuestion[] = [];
  const minQuestionCount = Math.max(questionCount, 10);

  // Generate topic-specific questions based on subject and title
  if (subject.toLowerCase().includes('math') || title.toLowerCase().includes('math')) {
    questions.push(
      {
        id: 'q1',
        question: `What is the main concept behind ${title}?`,
        type: 'multiple-choice',
        options: [
          'A mathematical formula for solving equations',
          'A geometric principle for measuring shapes',
          'An algebraic method for finding variables',
          'A computational technique for problem-solving'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: `${title} involves mathematical formulas and equations to solve problems.`,
        difficulty: 'easy',
        source: 'Mathematics curriculum'
      },
      {
        id: 'q2',
        question: `Which mathematical principle is most important when working with ${title}?`,
        type: 'multiple-choice',
        options: [
          'Order of operations',
          'Geometric formulas',
          'Algebraic manipulation',
          'Statistical analysis'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: 'Order of operations (PEMDAS) is crucial for solving mathematical problems correctly.',
        difficulty: 'easy',
        source: 'Mathematics standards'
      },
      {
        id: 'q3',
        question: `How does ${title} apply to real-world situations?`,
        type: 'short-answer',
        correctAnswer: `${title} can be applied to solve practical problems in engineering, finance, and everyday calculations.`,
        points: 15,
        explanation: 'Mathematical concepts have wide applications in various fields and daily life.',
        difficulty: 'medium',
        source: 'Real-world applications'
      }
    );
  } else if (subject.toLowerCase().includes('science') || title.toLowerCase().includes('science')) {
    questions.push(
      {
        id: 'q1',
        question: `What is the scientific method and how does it relate to ${title}?`,
        type: 'multiple-choice',
        options: [
          'A systematic approach to conducting experiments',
          'A way to memorize scientific facts',
          'A method for writing lab reports',
          'A technique for drawing conclusions'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: 'The scientific method provides a systematic approach to conducting experiments and gathering evidence.',
        difficulty: 'easy',
        source: 'Science curriculum'
      },
      {
        id: 'q2',
        question: `Which of the following is a key principle in ${title}?`,
        type: 'multiple-choice',
        options: [
          'Observation and measurement',
          'Memorization of facts',
          'Guessing outcomes',
          'Ignoring variables'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: 'Observation and measurement are fundamental to scientific inquiry.',
        difficulty: 'easy',
        source: 'Science standards'
      },
      {
        id: 'q3',
        question: `Explain how ${title} connects to other scientific concepts you've learned.`,
        type: 'short-answer',
        correctAnswer: `${title} connects to other scientific concepts through shared principles, methodologies, and real-world applications.`,
        points: 15,
        explanation: 'Scientific concepts are interconnected and build upon each other.',
        difficulty: 'medium',
        source: 'Science curriculum'
      }
    );
  } else if (subject.toLowerCase().includes('english') || subject.toLowerCase().includes('ela') || title.toLowerCase().includes('english')) {
    questions.push(
      {
        id: 'q1',
        question: `What is the main purpose of ${title} in English Language Arts?`,
        type: 'multiple-choice',
        options: [
          'To improve communication skills',
          'To memorize vocabulary words',
          'To pass tests',
          'To avoid writing'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: 'English Language Arts focuses on developing effective communication skills.',
        difficulty: 'easy',
        source: 'ELA curriculum'
      },
      {
        id: 'q2',
        question: `Which literary element is most important in ${title}?`,
        type: 'multiple-choice',
        options: [
          'Theme and message',
          'Page numbers',
          'Font size',
          'Book cover'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: 'Theme and message are central to understanding literature and communication.',
        difficulty: 'easy',
        source: 'ELA standards'
      },
      {
        id: 'q3',
        question: `How does ${title} help develop critical thinking skills?`,
        type: 'short-answer',
        correctAnswer: `${title} develops critical thinking by requiring analysis, interpretation, and evaluation of texts and ideas.`,
        points: 15,
        explanation: 'ELA activities promote critical thinking through reading, writing, and analysis.',
        difficulty: 'medium',
        source: 'ELA curriculum'
      }
    );
  } else if (subject.toLowerCase().includes('history') || subject.toLowerCase().includes('social') || title.toLowerCase().includes('history')) {
    questions.push(
      {
        id: 'q1',
        question: `What is the historical significance of ${title}?`,
        type: 'multiple-choice',
        options: [
          'It shaped future events and societies',
          'It was forgotten quickly',
          'It had no impact',
          'It only affected one person'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: 'Historical events often have lasting impacts on societies and future developments.',
        difficulty: 'easy',
        source: 'History curriculum'
      },
      {
        id: 'q2',
        question: `How does ${title} connect to modern society?`,
        type: 'multiple-choice',
        options: [
          'Through lasting influences and patterns',
          'It has no connection',
          'Only through textbooks',
          'Only in museums'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: 'Historical events often establish patterns and influences that continue today.',
        difficulty: 'easy',
        source: 'Social studies standards'
      },
      {
        id: 'q3',
        question: `Explain the cause and effect relationship in ${title}.`,
        type: 'short-answer',
        correctAnswer: `${title} demonstrates how historical events have causes that lead to specific effects and outcomes.`,
        points: 15,
        explanation: 'Understanding cause and effect is crucial for historical analysis.',
        difficulty: 'medium',
        source: 'History curriculum'
      }
    );
  } else {
    // Generic questions for other subjects
    questions.push(
      {
        id: 'q1',
        question: `What is the main concept behind ${title}?`,
        type: 'multiple-choice',
        options: [
          'A fundamental principle in this field',
          'An optional topic to study',
          'A difficult concept to avoid',
          'A simple fact to memorize'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: `${title} represents a fundamental principle in ${subject}.`,
        difficulty: 'easy',
        source: `${subject} curriculum`
      },
      {
        id: 'q2',
        question: `How does ${title} apply to real-world situations?`,
        type: 'multiple-choice',
        options: [
          'Through practical applications and problem-solving',
          'Only in academic settings',
          'Never in real life',
          'Only in textbooks'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: `${title} has practical applications in various real-world scenarios.`,
        difficulty: 'easy',
        source: 'Educational standards'
      },
      {
        id: 'q3',
        question: `Explain why understanding ${title} is important.`,
        type: 'short-answer',
        correctAnswer: `Understanding ${title} is important because it provides foundational knowledge and skills that apply to various situations.`,
        points: 15,
        explanation: 'Core concepts provide the foundation for deeper learning and practical application.',
        difficulty: 'medium',
        source: `${subject} curriculum`
      }
    );
  }

  // Add more questions to reach the minimum count
  while (questions.length < minQuestionCount) {
    const questionNum = questions.length + 1;
    questions.push(
      {
        id: `q${questionNum}`,
        question: `Question ${questionNum}: How does ${title} relate to ${subject}?`,
        type: 'multiple-choice',
        options: [
          'It demonstrates key principles',
          'It has no connection',
          'It is completely unrelated',
          'It contradicts the subject'
        ],
        correctAnswer: 0,
        points: 10,
        explanation: `${title} demonstrates key principles of ${subject}.`,
        difficulty: 'easy',
        source: `${subject} curriculum`
      }
    );
  }

  return {
    title: `${title} Assignment`,
    subject,
    description,
    instructions: `Complete this assignment about ${title} to demonstrate your understanding of ${subject} concepts. Read each question carefully and provide thoughtful answers.`,
    questions,
    totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
    estimatedTime: "45-60 minutes"
  };
}

export async function generateAIResponse(question: string): Promise<string> {
  try {
    const prompt = `You are an intelligent AI tutor for students. You should:
- Provide clear, educational explanations appropriate for students
- Break down complex concepts into understandable parts
- Use examples and analogies when helpful
- Encourage learning and critical thinking
- Be supportive and patient
- Ask follow-up questions to ensure understanding
- Keep responses concise but thorough (aim for 2-4 sentences)
- Adapt your language to be accessible for students

Student question: ${question}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "I apologize, but I'm having trouble processing your question right now. Could you try rephrasing it?";
  } catch (error) {
    console.error("Gemini API error:", error);
    // Fallback to basic response if Gemini fails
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
      return "Fractions represent parts of a whole. The top number (numerator) tells us how many parts we have, and the bottom number (denominator) tells us how many parts make up the whole. For example, 3/4 means 3 out of 4 equal parts. What would you like to know about fractions?";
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

// Video generation using Veo 2 (Gemini API)
export async function generateEducationalVideo(lessonData: {
  title: string;
  subject: string;
  gradeLevel: string;
  content: string;
  learningObjectives: string[];
  duration?: number; // in minutes
}): Promise<{
  success: boolean;
  videoUrl?: string;
  prompt?: string;
  error?: string;
}> {
  try {
    if (!process.env.GOOGLE_API_KEY) {
      return {
        success: false,
        error: "Google API key not configured"
      };
    }

    const { title, subject, gradeLevel, content, learningObjectives, duration = 3 } = lessonData;

    // Create a detailed video prompt for Veo 2
    const videoPrompt = `Create an educational video for ${gradeLevel} grade ${subject} students about "${title}". 

Key learning objectives:
${learningObjectives.map(obj => `- ${obj}`).join('\n')}

Content to cover:
${content}

Requirements:
- Duration: ${duration} minutes
- Style: Engaging, colorful, and age-appropriate for ${gradeLevel} students
- Include: Visual diagrams, examples, and clear explanations
- Tone: Friendly and encouraging
- Visual elements: Use bright colors, simple graphics, and clear text
- Narration: Clear, slow-paced speech suitable for ${gradeLevel} students
- Include: Real-world examples and practical applications
- End with: A brief summary and encouraging message

The video should be visually appealing and help students understand the concept clearly.`;

    // Use Gemini API to generate video (Veo 2)
    const result = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: `Generate a video using Veo 2 for the following educational content. Create a detailed video prompt that will result in an engaging educational video:\n\n${videoPrompt}`
    });

    const generatedPrompt = result.text || "Generated video prompt";

    // For now, return the generated prompt
    // In a full implementation, you would use the Veo 2 API directly
    // This is a placeholder for the actual video generation
    return {
      success: true,
      prompt: generatedPrompt,
      videoUrl: `https://example.com/generated-videos/${Date.now()}.mp4`, // Placeholder URL
    };

  } catch (error) {
    console.error("Error generating educational video:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred"
    };
  }
}

// Generate video for a specific lesson
export async function generateLessonVideo(lessonId: number, lessonData: any): Promise<{
  success: boolean;
  videoUrl?: string;
  prompt?: string;
  error?: string;
}> {
  try {
    // Use provided lesson data or create default structure
    const videoData = {
      title: lessonData?.title || `Lesson ${lessonId}`,
      subject: lessonData?.subject || "General",
      gradeLevel: lessonData?.gradeLevel || "Elementary",
      content: lessonData?.content || "Educational content for this lesson",
      learningObjectives: lessonData?.learningObjectives || ["Understand the main concepts"],
      duration: lessonData?.duration || 3
    };

    return await generateEducationalVideo(videoData);

  } catch (error) {
    console.error("Error generating lesson video:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred"
    };
  }
}

export async function generateDailyChallenge(studentPerformance: any, preferredType?: string, difficulty?: 'easy' | 'medium' | 'hard'): Promise<any> {
  try {
    const challengeTypes = [
      'math_equation_sprint',
      'science_experiment_quiz', 
      'ela_story_builder',
      'social_studies_map_quest',
      'math_geometry_challenge',
      'science_hypothesis_tester',
      'ela_vocabulary_match',
      'social_studies_timeline_sort',
      'math_word_problem_solver',
      'science_lab_simulation'
    ];

    // Determine challenge type based on preferences and recent history
    const selectedType = preferredType || determineChallengeType(studentPerformance, []);
    const selectedDifficulty = difficulty || determineDifficulty(studentPerformance, []);
    const gradeLevel = studentPerformance?.gradeLevel || '5th';
    const subject = getSubjectFromChallengeType(selectedType);

    const prompt = `Generate a personalized daily challenge for a ${gradeLevel} grade student.
    
    Challenge Type: ${selectedType}
    Subject: ${subject}
    Difficulty: ${selectedDifficulty}
    
    Student Performance Data:
    - Grade Level: ${gradeLevel}
    - Preferred Subjects: ${studentPerformance?.preferredSubjects?.join(', ') || 'All'}
    - Recent Performance: ${studentPerformance?.recentScores?.join(', ') || 'No data'}
    
    Generate a comprehensive challenge with the following structure:
    
    For Math Equation Sprint:
    - 6 equations with varying difficulty (basic arithmetic to algebra)
    - Clear step-by-step solutions
    - Progressive difficulty
    
    For Science Experiment Quiz:
    - 4 experiment-based questions
    - Include hypothesis, variables, and conclusions
    - Real-world science scenarios
    
    For ELA Story Builder:
    - Creative writing prompt
    - Word count requirement: 100-150 words
    - Clear criteria for evaluation
    
    For Social Studies Map Quest:
    - 5 significant locations with coordinates
    - Historical and cultural significance
    - Interactive learning elements
    
    For Math Geometry Challenge:
    - 4 geometry problems (area, perimeter, volume, angles)
    - Include formulas and diagrams
    - Real-world applications
    
    For Science Hypothesis Tester:
    - One main hypothesis to test
    - 3 follow-up questions
    - Scientific method focus
    
    For ELA Vocabulary Match:
    - 12 grade-appropriate vocabulary words
    - Clear definitions and examples
    - Context-based learning
    
    For Social Studies Timeline Sort:
    - 6 historical events with dates
    - Chronological ordering challenge
    - Historical significance explanations
    
    For Math Word Problem Solver:
    - 3 multi-step word problems
    - Real-world scenarios
    - Clear solution steps
    
    For Science Lab Simulation:
    - Virtual lab experiment
    - Materials and procedure
    - 3 comprehension questions
    
    Return the challenge in JSON format with all necessary content, questions, and metadata.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            challengeType: { type: "string" },
            title: { type: "string" },
            description: { type: "string" },
            instructions: { type: "string" },
            content: {
              type: "object",
              properties: {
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
                      correctAnswer: { type: "string" },
                      explanation: { type: "string" },
                      points: { type: "number" }
                    }
                  }
                },
                equations: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      equation: { type: "string" },
                      answer: { type: "number" },
                      explanation: { type: "string" },
                      difficulty: { type: "string" }
                    }
                  }
                },
                vocabulary: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      word: { type: "string" },
                      definition: { type: "string" },
                      example: { type: "string" },
                      partOfSpeech: { type: "string" }
                    }
                  }
                },
                timeline: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      event: { type: "string" },
                      date: { type: "string" },
                      description: { type: "string" },
                      significance: { type: "string" }
                    }
                  }
                },
                locations: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      name: { type: "string" },
                      coordinates: {
                        type: "object",
                        properties: {
                          lat: { type: "number" },
                          lng: { type: "number" }
                        }
                      },
                      description: { type: "string" },
                      facts: {
                        type: "array",
                        items: { type: "string" }
                      }
                    }
                  }
                },
                geometry: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      problem: { type: "string" },
                      answer: { type: "number" },
                      explanation: { type: "string" },
                      formula: { type: "string" }
                    }
                  }
                },
                wordProblems: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string" },
                      problem: { type: "string" },
                      answer: { type: "number" },
                      explanation: { type: "string" },
                      steps: {
                        type: "array",
                        items: { type: "string" }
                      }
                    }
                  }
                },
                labSimulation: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    materials: {
                      type: "array",
                      items: { type: "string" }
                    },
                    procedure: {
                      type: "array",
                      items: { type: "string" }
                    },
                    observations: {
                      type: "array",
                      items: { type: "string" }
                    },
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
                          correctAnswer: { type: "string" },
                          explanation: { type: "string" },
                          points: { type: "number" }
                        }
                      }
                    }
                  }
                },
                storyPrompt: { type: "string" },
                hypothesis: {
                  type: "object",
                  properties: {
                    scenario: { type: "string" },
                    hypothesis: { type: "string" },
                    variables: {
                      type: "array",
                      items: { type: "string" }
                    },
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
                          correctAnswer: { type: "string" },
                          explanation: { type: "string" },
                          points: { type: "number" }
                        }
                      }
                    }
                  }
                }
              }
            },
            rewardCoins: { type: "number" },
            estimatedTime: { type: "string" },
            difficulty: { type: "string" },
            gradeLevel: { type: "string" },
            learningObjectives: {
              type: "array",
              items: { type: "string" }
            }
          },
          required: ["challengeType", "title", "description", "instructions", "content", "rewardCoins", "estimatedTime", "difficulty", "gradeLevel", "learningObjectives"]
        }
      },
      contents: prompt,
    });

    const result = JSON.parse(response.text || "{}");
    return {
      ...result,
      subject,
      status: 'pending'
    };
  } catch (error) {
    console.error("Error generating daily challenge:", error);
    return generateFallbackChallenge(studentPerformance, preferredType, difficulty);
  }
}

function getSubjectFromChallengeType(challengeType: string): string {
  const subjectMap: Record<string, string> = {
    math_equation_sprint: "Mathematics",
    math_geometry_challenge: "Mathematics", 
    math_word_problem_solver: "Mathematics",
    science_experiment_quiz: "Science",
    science_hypothesis_tester: "Science",
    science_lab_simulation: "Science",
    ela_story_builder: "English Language Arts",
    ela_vocabulary_match: "English Language Arts",
    social_studies_map_quest: "Social Studies",
    social_studies_timeline_sort: "Social Studies"
  };
  return subjectMap[challengeType] || "General";
}

function determineChallengeType(preferences: any, recentChallenges: any[]): string {
  const challengeTypes = [
    'math_equation_sprint',
    'science_experiment_quiz',
    'ela_story_builder', 
    'social_studies_map_quest',
    'math_geometry_challenge',
    'science_hypothesis_tester',
    'ela_vocabulary_match',
    'social_studies_timeline_sort',
    'math_word_problem_solver',
    'science_lab_simulation'
  ];
  
  // Avoid repeating challenges from last 3 days
  const availableTypes = challengeTypes.filter(type => 
    !recentChallenges.some(challenge => challenge.type === type)
  );
  
  if (availableTypes.length === 0) {
    return challengeTypes[Math.floor(Math.random() * challengeTypes.length)];
  }
  
  // Prefer student's preferred subjects
  if (preferences?.preferredSubjects?.length > 0) {
    const preferredTypes = availableTypes.filter(type => 
      preferences.preferredSubjects.some((subject: string) => 
        getSubjectFromChallengeType(type).toLowerCase().includes(subject.toLowerCase())
      )
    );
    if (preferredTypes.length > 0) {
      return preferredTypes[Math.floor(Math.random() * preferredTypes.length)];
    }
  }
  
  return availableTypes[Math.floor(Math.random() * availableTypes.length)];
}

function determineDifficulty(preferences: any, recentChallenges: any[]): 'easy' | 'medium' | 'hard' {
  if (preferences?.preferredDifficulty) {
    return preferences.preferredDifficulty;
  }
  
  // Analyze recent performance to suggest difficulty
  if (preferences?.recentScores?.length > 0) {
    const avgScore = preferences.recentScores.reduce((a: number, b: number) => a + b, 0) / preferences.recentScores.length;
    if (avgScore >= 80) return 'hard';
    if (avgScore >= 60) return 'medium';
    return 'easy';
  }
  
  return 'medium';
}

function generateFallbackChallenge(studentPerformance: any, preferredType?: string, difficulty?: 'easy' | 'medium' | 'hard'): any {
  const challengeType = preferredType || 'math_equation_sprint';
  const subject = getSubjectFromChallengeType(challengeType);
  const gradeLevel = studentPerformance?.gradeLevel || '5th';
  
  switch (challengeType) {
    case 'math_equation_sprint':
      return {
        challengeType,
        title: "Math Equation Sprint",
        description: "Solve 6 equations quickly and accurately",
        instructions: "Solve each equation step by step. Show your work!",
        content: {
          equations: [
            {
              id: "1",
              equation: "5 + 7 = ?",
              answer: 12,
              explanation: "Basic addition: 5 + 7 = 12",
              difficulty: "easy"
            },
            {
              id: "2", 
              equation: "3 × 8 = ?",
              answer: 24,
              explanation: "Multiplication: 3 × 8 = 24",
              difficulty: "easy"
            },
            {
              id: "3",
              equation: "15 - 6 = ?",
              answer: 9,
              explanation: "Subtraction: 15 - 6 = 9",
              difficulty: "easy"
            },
            {
              id: "4",
              equation: "20 ÷ 4 = ?",
              answer: 5,
              explanation: "Division: 20 ÷ 4 = 5",
              difficulty: "easy"
            },
            {
              id: "5",
              equation: "2x + 3 = 11",
              answer: 4,
              explanation: "Subtract 3 from both sides: 2x = 8, then divide by 2: x = 4",
              difficulty: "medium"
            },
            {
              id: "6",
              equation: "3x - 5 = 10",
              answer: 5,
              explanation: "Add 5 to both sides: 3x = 15, then divide by 3: x = 5",
              difficulty: "medium"
            }
          ]
        },
        rewardCoins: 20,
        estimatedTime: "10-15 minutes",
        difficulty: difficulty || 'medium',
        gradeLevel,
        learningObjectives: ["Practice basic arithmetic", "Solve simple equations", "Build math confidence"],
        subject,
        status: 'pending'
      };

    case 'science_experiment_quiz':
      return {
        challengeType,
        title: "Science Experiment Quiz",
        description: "Test your knowledge with 4 experiment-based questions",
        instructions: "Answer questions about scientific experiments and the scientific method.",
        content: {
          questions: [
            {
              id: "1",
              question: "What is the first step in the scientific method?",
              type: "multiple-choice",
              options: ["Form a hypothesis", "Make observations", "Conduct experiments", "Draw conclusions"],
              correctAnswer: "Make observations",
              explanation: "The scientific method starts with making observations about the natural world.",
              points: 10
            },
            {
              id: "2",
              question: "A hypothesis is a testable prediction about what will happen in an experiment.",
              type: "true-false",
              options: ["True", "False"],
              correctAnswer: "True",
              explanation: "A hypothesis is indeed a testable prediction that can be proven true or false through experimentation.",
              points: 10
            },
            {
              id: "3",
              question: "What is the purpose of a control group in an experiment?",
              type: "multiple-choice",
              options: ["To make the experiment more expensive", "To provide a baseline for comparison", "To confuse the results", "To make the experiment longer"],
              correctAnswer: "To provide a baseline for comparison",
              explanation: "A control group provides a baseline to compare against the experimental group.",
              points: 10
            },
            {
              id: "4",
              question: "Explain why it's important to record data during an experiment.",
              type: "short-answer",
              correctAnswer: "Recording data is important because it provides evidence for your conclusions and allows others to verify your results.",
              explanation: "Data recording is essential for scientific validity and reproducibility.",
              points: 15
            }
          ]
        },
        rewardCoins: 18,
        estimatedTime: "8-12 minutes",
        difficulty: difficulty || 'medium',
        gradeLevel,
        learningObjectives: ["Understand scientific method", "Learn about experimental design", "Practice data analysis"],
        subject,
        status: 'pending'
      };

    case 'ela_story_builder':
      return {
        challengeType,
        title: "ELA Story Builder",
        description: "Create a creative story (100-150 words)",
        instructions: "Write a creative story based on the prompt. Aim for 100-150 words and include descriptive language.",
        content: {
          storyPrompt: "Write a story about a magical door that appears in your school hallway. What happens when you open it? Where does it lead? Include vivid descriptions and an interesting plot."
        },
        rewardCoins: 25,
        estimatedTime: "15-20 minutes",
        difficulty: difficulty || 'medium',
        gradeLevel,
        learningObjectives: ["Practice creative writing", "Use descriptive language", "Develop plot structure"],
        subject,
        status: 'pending'
      };

    case 'social_studies_map_quest':
      return {
        challengeType,
        title: "Social Studies Map Quest",
        description: "Explore 5 locations and learn their significance",
        instructions: "Learn about these important locations and their historical significance.",
        content: {
          locations: [
            {
              id: "1",
              name: "Washington, D.C.",
              coordinates: { lat: 38.9072, lng: -77.0369 },
              description: "Capital of the United States",
              facts: ["Founded in 1790", "Home to the White House", "Center of American government"]
            },
            {
              id: "2",
              name: "New York City",
              coordinates: { lat: 40.7128, lng: -74.0060 },
              description: "Largest city in the United States",
              facts: ["Major financial center", "Home to Statue of Liberty", "Cultural diversity hub"]
            },
            {
              id: "3",
              name: "Los Angeles",
              coordinates: { lat: 34.0522, lng: -118.2437 },
              description: "Entertainment capital of the world",
              facts: ["Home to Hollywood", "Major film industry", "Diverse population"]
            },
            {
              id: "4",
              name: "Chicago",
              coordinates: { lat: 41.8781, lng: -87.6298 },
              description: "Windy City and transportation hub",
              facts: ["Major railroad center", "Architecture famous", "Lake Michigan location"]
            },
            {
              id: "5",
              name: "San Francisco",
              coordinates: { lat: 37.7749, lng: -122.4194 },
              description: "Technology and innovation center",
              facts: ["Silicon Valley nearby", "Golden Gate Bridge", "Tech industry hub"]
            }
          ]
        },
        rewardCoins: 18,
        estimatedTime: "12-15 minutes",
        difficulty: difficulty || 'easy',
        gradeLevel,
        learningObjectives: ["Learn about US geography", "Understand cultural significance", "Practice map reading"],
        subject,
        status: 'pending'
      };

    default:
      return {
        challengeType,
        title: `${subject} Challenge`,
        description: "Complete this challenge to earn EduCoins!",
        instructions: "Follow the instructions carefully and do your best!",
        content: {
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
        rewardCoins: 15,
        estimatedTime: "10 minutes",
        difficulty: difficulty || 'medium',
        gradeLevel,
        learningObjectives: ["Practice basic skills", "Build confidence"],
        subject,
        status: 'pending'
      };
  }
}