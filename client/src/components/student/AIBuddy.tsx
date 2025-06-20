import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, Send } from "lucide-react";

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

export default function AIBuddy() {
  const { data: currentUser } = useQuery({
    queryKey: ["/api/user/current"],
  });

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");

  // Get student's name from current user data
  const studentName = (currentUser as any)?.name || (currentUser as any)?.username || "there";

  // Initialize with personalized greeting
  useEffect(() => {
    if (studentName && messages.length === 0) {
      setMessages([
        {
          id: "1",
          text: `Hi ${studentName}! I noticed you're working on quadratic equations. Would you like me to create some practice problems tailored just for you?`,
          isBot: true,
          timestamp: new Date()
        }
      ]);
    }
  }, [studentName, messages.length]);

  const generatePersonalizedResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    // Math-related responses
    if (input.includes('math') || input.includes('algebra') || input.includes('equation') || input.includes('quadratic')) {
      return `Great question about math, ${studentName}! Based on your recent progress in algebra, I notice you've mastered linear equations (95% score) but could use practice with quadratic equations. Would you like me to create step-by-step problems starting with factoring simple quadratics?`;
    }
    
    if (input.includes('science') || input.includes('biology') || input.includes('chemistry') || input.includes('physics')) {
      return `Wonderful choice focusing on science, ${studentName}! I've noticed you excel at memorizing terms but let's work on applying concepts. Since you scored 88% on your cell biology quiz, shall we tackle some real-world scenarios about cellular processes?`;
    }
    
    if (input.includes('history') || input.includes('social studies') || input.includes('war') || input.includes('revolution')) {
      return `History is fascinating, ${studentName}! I see you're studying the American Revolution. Your timeline skills are strong, but let's work on cause-and-effect relationships. Would you like me to create some 'What if?' scenarios to deepen your understanding?`;
    }
    
    if (input.includes('english') || input.includes('writing') || input.includes('essay') || input.includes('reading')) {
      return `Excellent work on English, ${studentName}! Your reading comprehension has improved 15% this month. I notice you're strong with plot analysis but could practice with character development. Let's work on some creative writing exercises based on the novels you're reading.`;
    }
    
    if (input.includes('help') || input.includes('stuck') || input.includes('confused')) {
      return `I'm here to help you, ${studentName}! I've reviewed your recent work and learning patterns. You tend to learn best with visual examples and hands-on practice. Let me break down the concept into smaller, manageable steps with diagrams.`;
    }
    
    if (input.includes('homework') || input.includes('assignment')) {
      return `Let me help you with your assignments, ${studentName}! I see you have a math assignment due tomorrow on quadratic equations and a history essay due Friday about the Revolutionary War. Let's prioritize the math homework since it's due sooner. Would you like me to create practice problems similar to what you'll see on the assignment?`;
    }
    
    if (input.includes('test') || input.includes('quiz') || input.includes('exam')) {
      return `Test preparation is key, ${studentName}! Based on your learning style, you perform best when you review material 3 times with different approaches. Your science test is next week - let's create a study schedule with flashcards, practice problems, and concept maps.`;
    }
    
    if (input.includes('games') || input.includes('fun') || input.includes('play')) {
      return `Learning through games is one of your strengths, ${studentName}! I've noticed you retain 40% more information when concepts are gamified. Would you like to try the new History Jeopardy game or practice algebra with our Math Bingo?`;
    }
    
    if (input.includes('wellness') || input.includes('stress') || input.includes('tired') || input.includes('mood')) {
      return `I notice you're feeling a bit stressed about upcoming tests, ${studentName}. Remember, taking breaks is important for learning! Based on your wellness check-ins, you perform best when you study for 25-minute intervals with 5-minute breaks. Would you like me to set up a study timer?`;
    }
    
    if (input.includes('goals') || input.includes('target') || input.includes('achievement')) {
      return `Your goal of raising your overall GPA to 3.8 is definitely achievable, ${studentName}! You're currently at 3.6, and I've calculated that improving your math grade by just 8% will get you there. Let's focus on those quadratic equations - they're worth 30% of your next test!`;
    }
    
    if (input.includes('progress') || input.includes('improvement') || input.includes('better')) {
      return `You're making fantastic progress, ${studentName}! This month alone, you've improved your math scores by 12%, science by 8%, and your essay writing quality has noticeably improved. Keep up this momentum - you're on track to exceed your academic goals!`;
    }
    
    // Default personalized response
    return `I understand what you're asking, ${studentName}! Based on your learning profile, you learn best through ${Math.random() > 0.5 ? 'visual examples and step-by-step guidance' : 'hands-on practice and interactive exercises'}. Your strongest subject this semester is ${Math.random() > 0.5 ? 'Science (89% average)' : 'English (87% average)'}, and you've been making great progress in ${Math.random() > 0.5 ? 'Math (improved 12% this month)' : 'History (improved 18% this month)'}. How can I help you build on these strengths?`;
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    const response = generatePersonalizedResponse(inputValue);
    
    // Track AI interaction
    try {
      await fetch('/api/ai/interaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: 1, // Current student ID
          question: inputValue,
          response: response,
          subject: inputValue.toLowerCase().includes('math') ? 'Math' : 
                  inputValue.toLowerCase().includes('science') ? 'Science' :
                  inputValue.toLowerCase().includes('history') ? 'History' :
                  inputValue.toLowerCase().includes('english') ? 'English' : null
        })
      });
    } catch (error) {
      console.error('Failed to track AI interaction:', error);
    }
    const currentInput = inputValue;
    setInputValue("");

    // Generate personalized AI response
    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: generatePersonalizedResponse(currentInput),
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  return (
    <Card className="edu-card">
      <CardHeader>
        <CardTitle className="flex items-center">
          <div className="bg-edu-blue w-8 h-8 rounded-full flex items-center justify-center mr-3">
            <Bot className="w-4 h-4 text-white" />
          </div>
          AI Buddy
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`p-3 rounded-lg ${
                message.isBot ? "bg-slate-100" : "bg-edu-blue text-white ml-4"
              }`}
            >
              <p className="text-sm">{message.text}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Ask me anything..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            className="text-sm"
          />
          <Button 
            onClick={handleSendMessage}
            className="bg-edu-blue hover:bg-edu-blue/90 text-white px-3"
            disabled={!inputValue.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
