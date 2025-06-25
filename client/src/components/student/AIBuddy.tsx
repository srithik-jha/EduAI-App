import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, Send, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

export default function AIBuddy() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");

  // Get student's name from current user data
  const studentName = user?.firstName ? `${user.firstName} ${user.lastName}` : user?.username || "there";

  // AI interaction mutation
  const aiInteractionMutation = useMutation({
    mutationFn: async (question: string) => {
      const response = await fetch("/api/ai/interaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          studentId: user?.id, 
          question 
        })
      });
      
      if (!response.ok) {
        throw new Error("Failed to get AI response");
      }
      
      return response.json();
    },
    onSuccess: (response: any) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: response.answer,
        isBot: true,
        timestamp: new Date()
      }]);
    },
    onError: () => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: "I'm having trouble connecting right now. Please try again in a moment.",
        isBot: true,
        timestamp: new Date()
      }]);
    }
  });

  // Initialize with personalized greeting
  useEffect(() => {
    if (studentName && messages.length === 0) {
      setMessages([
        {
          id: "1",
          text: `Hi ${studentName}! I'm your AI learning assistant. I can help you with homework, explain concepts, create practice problems, and answer any questions you have about your studies. What would you like to work on today?`,
          isBot: true,
          timestamp: new Date()
        }
      ]);
    }
  }, [studentName, messages.length]);

  const handleSendMessage = () => {
    if (!inputValue.trim() || aiInteractionMutation.isPending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Send to real AI service
    aiInteractionMutation.mutate(inputValue);
    setInputValue("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">AI Learning Assistant</h1>
        <p className="text-slate-600">Get personalized help with your studies</p>
      </div>

      <Card className="edu-card h-[600px] flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bot className="w-5 h-5 mr-2 text-blue-500" />
            Chat with Your AI Tutor
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-slate-50 rounded-lg">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.isBot
                      ? 'bg-white text-slate-800 border border-slate-200'
                      : 'bg-blue-500 text-white'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
            {aiInteractionMutation.isPending && (
              <div className="flex justify-start">
                <div className="bg-white text-slate-800 border border-slate-200 px-4 py-2 rounded-lg flex items-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your studies..."
              className="flex-1"
              disabled={aiInteractionMutation.isPending}
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || aiInteractionMutation.isPending}
              size="sm"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="mt-6 grid md:grid-cols-3 gap-4">
        <Card className="edu-card cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setInputValue("Can you help me with my math homework?")}>
          <CardContent className="p-4 text-center">
            <h4 className="font-medium text-slate-800 mb-1">Math Help</h4>
            <p className="text-sm text-slate-600">Get help with equations and problems</p>
          </CardContent>
        </Card>
        <Card className="edu-card cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setInputValue("I need to study for my science test")}>
          <CardContent className="p-4 text-center">
            <h4 className="font-medium text-slate-800 mb-1">Test Prep</h4>
            <p className="text-sm text-slate-600">Create study plans and practice tests</p>
          </CardContent>
        </Card>
        <Card className="edu-card cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setInputValue("Can you explain this concept to me?")}>
          <CardContent className="p-4 text-center">
            <h4 className="font-medium text-slate-800 mb-1">Explain Concepts</h4>
            <p className="text-sm text-slate-600">Break down complex topics step by step</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}