import { useState } from "react";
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
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hi Alex! I noticed you're working on quadratic equations. Would you like me to create some practice problems?",
      isBot: true,
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");

  const generatePersonalizedResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    // Math-related responses
    if (input.includes('math') || input.includes('algebra') || input.includes('equation') || input.includes('quadratic')) {
      return "I see you're working on math! Based on your recent progress in algebra, I notice you've mastered linear equations (95% score) but could use practice with quadratic equations. Would you like me to create step-by-step problems starting with factoring simple quadratics?";
    }
    
    if (input.includes('science') || input.includes('biology') || input.includes('chemistry') || input.includes('physics')) {
      return "Great choice focusing on science! I've noticed you excel at memorizing terms but let's work on applying concepts. Since you scored 88% on your cell biology quiz, shall we tackle some real-world scenarios about cellular processes?";
    }
    
    if (input.includes('history') || input.includes('social studies') || input.includes('war') || input.includes('revolution')) {
      return "History is fascinating! I see you're studying the American Revolution. Your timeline skills are strong, but let's work on cause-and-effect relationships. Would you like me to create some 'What if?' scenarios to deepen your understanding?";
    }
    
    if (input.includes('english') || input.includes('writing') || input.includes('essay') || input.includes('reading')) {
      return "Excellent! Your reading comprehension has improved 15% this month. I notice you're strong with plot analysis but could practice with character development. Let's work on some creative writing exercises based on the novels you're reading.";
    }
    
    if (input.includes('help') || input.includes('stuck') || input.includes('confused')) {
      return "I'm here to help! I've reviewed your recent work and learning patterns. You tend to learn best with visual examples and hands-on practice. Let me break down the concept into smaller, manageable steps with diagrams.";
    }
    
    if (input.includes('homework') || input.includes('assignment')) {
      return "I see you have a math assignment due tomorrow on quadratic equations and a history essay due Friday about the Revolutionary War. Let's prioritize the math homework since it's due sooner. Would you like me to create practice problems similar to what you'll see on the assignment?";
    }
    
    if (input.includes('test') || input.includes('quiz') || input.includes('exam')) {
      return "Test preparation is key! Based on your learning style, you perform best when you review material 3 times with different approaches. Your science test is next week - let's create a study schedule with flashcards, practice problems, and concept maps.";
    }
    
    if (input.includes('game') || input.includes('fun') || input.includes('play')) {
      return "Learning through games is one of your strengths! I've noticed you retain 40% more information when concepts are gamified. Would you like to try the new History Jeopardy game or practice algebra with our Math Bingo?";
    }
    
    // Default personalized response
    return `I understand what you're asking! Based on your learning profile, you learn best through ${Math.random() > 0.5 ? 'visual examples and step-by-step guidance' : 'hands-on practice and interactive exercises'}. Your strongest subject this semester is ${Math.random() > 0.5 ? 'Science (89% average)' : 'English (87% average)'}, and you've been making great progress in ${Math.random() > 0.5 ? 'Math (improved 12% this month)' : 'History (improved 18% this month)'}. How can I help you build on these strengths?`;
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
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
