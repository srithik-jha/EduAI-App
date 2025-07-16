import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, Send, Loader2, AlertCircle, Wifi, WifiOff } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/AuthContext";
import HelpRequestModal from "./HelpRequestModal";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
  type?: 'text' | 'lesson' | 'resource';
  data?: any;
}

export default function AIBuddy() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected'>('connecting');

  // Get student's name from current user data
  const studentName = user?.firstName ? `${user.firstName} ${user.lastName}` : user?.username || "there";

  // AI interaction mutation with improved error handling
  const aiInteractionMutation = useMutation({
    mutationFn: async (question: string) => {
      try {
        // Check connection status first
        if (connectionStatus !== 'connected') {
          throw new Error('AI service is not available');
        }

        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const response = await fetch("/api/ai/interaction", {
        method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": token ? `Bearer ${token}` : "",
            "X-Student-ID": user?.id?.toString() || "",
            "X-Grade-Level": user?.gradeLevel?.toString() || "8"
          },
        body: JSON.stringify({ 
          studentId: user?.id, 
            question,
            context: "student_help",
            gradeLevel: user?.gradeLevel || "8",
            timestamp: new Date().toISOString()
        })
      });
      
      if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
      }
      
        const data = await response.json();
        return data;
      } catch (error) {
        console.error("AI interaction error:", error);
        throw error;
      }
    },
    onSuccess: (response: any) => {
      const newMessage: Message = {
        id: Date.now().toString(),
        text: response.answer || response.message || "I'm here to help! What would you like to learn?",
        isBot: true,
        timestamp: new Date(),
        type: response.type || 'text',
        data: response.data
      };
      
      setMessages(prev => [...prev, newMessage]);
      
      // Show success toast for lesson plans
      if (response.type === 'lesson') {
        toast({
          title: "Lesson Plan Generated",
          description: "Your personalized lesson plan is ready!",
        });
      }
    },
    onError: (error: any) => {
      console.error("AI interaction failed:", error);
      
      const errorMessage = error.message?.includes('AI service is not available') 
        ? "I'm having trouble connecting to my services right now. Please check your internet connection and try again in a moment."
        : "I'm having trouble processing your request right now. Please try again, or you can request 1:1 help with a teacher.";
      
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: errorMessage,
        isBot: true,
        timestamp: new Date()
      }]);
      
      toast({
        title: "Connection Error",
        description: "Unable to connect to AI service. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Initialize with personalized greeting and connection check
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

  // Check AI service connection with improved error handling
  useEffect(() => {
    const checkConnection = async () => {
      setConnectionStatus('connecting');
      try {
        const response = await fetch("/api/ai/health", {
          method: "GET",
          headers: { 
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          }
        });
        
        if (response.ok) {
          setIsConnected(true);
          setConnectionStatus('connected');
        } else {
          setIsConnected(false);
          setConnectionStatus('disconnected');
        }
      } catch (error) {
        console.error("Connection check failed:", error);
        setIsConnected(false);
        setConnectionStatus('disconnected');
      }
    };
    
    checkConnection();
    const interval = setInterval(checkConnection, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = () => {
    if (!inputValue.trim() || aiInteractionMutation.isPending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Send to AI service
    aiInteractionMutation.mutate(inputValue);
    setInputValue("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickAction = (action: string) => {
    setInputValue(action);
    handleSendMessage();
  };

  const getConnectionStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <Wifi className="w-4 h-4 text-green-500" />;
      case 'connecting':
        return <Loader2 className="w-4 h-4 animate-spin text-yellow-500" />;
      case 'disconnected':
        return <WifiOff className="w-4 h-4 text-red-500" />;
      default:
        return <WifiOff className="w-4 h-4 text-red-500" />;
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'AI Service Connected';
      case 'connecting':
        return 'Connecting...';
      case 'disconnected':
        return 'AI Service Unavailable';
      default:
        return 'AI Service Unavailable';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">AI Learning Assistant</h1>
        <p className="text-slate-600">Get personalized help with your studies</p>
        
        {/* Connection Status */}
        <div className="flex items-center gap-2 mt-2">
          {getConnectionStatusIcon()}
          <span className="text-sm text-slate-600">
            {getConnectionStatusText()}
          </span>
        </div>
      </div>

      <Card className="edu-card h-[600px] flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
            <Bot className="w-5 h-5 mr-2 text-blue-500" />
            Chat with Your AI Tutor
            </div>
            {connectionStatus !== 'connected' && (
              <div className="flex items-center gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4" />
                Service Unavailable
              </div>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-slate-50 rounded-lg max-h-[400px] scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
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
                  <p className="text-sm break-words">{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  {message.type === 'lesson' && message.data && (
                    <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-200">
                      <p className="text-xs font-medium text-blue-800">Lesson Plan Generated</p>
                      <p className="text-xs text-blue-600">{message.data.title}</p>
                    </div>
                  )}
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
              disabled={aiInteractionMutation.isPending || connectionStatus !== 'connected'}
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || aiInteractionMutation.isPending || connectionStatus !== 'connected'}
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
              onClick={() => handleQuickAction("Can you help me with my math homework?")}>
          <CardContent className="p-4 text-center">
            <h4 className="font-medium text-slate-800 mb-1">Math Help</h4>
            <p className="text-sm text-slate-600">Get help with equations and problems</p>
          </CardContent>
        </Card>
        <Card className="edu-card cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => handleQuickAction("I need to study for my science test")}>
          <CardContent className="p-4 text-center">
            <h4 className="font-medium text-slate-800 mb-1">Test Prep</h4>
            <p className="text-sm text-slate-600">Create study plans and practice tests</p>
          </CardContent>
        </Card>
        <Card className="edu-card cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => handleQuickAction("Can you explain this concept to me?")}>
          <CardContent className="p-4 text-center">
            <h4 className="font-medium text-slate-800 mb-1">Explain Concepts</h4>
            <p className="text-sm text-slate-600">Break down complex topics step by step</p>
          </CardContent>
        </Card>
        <Card className="edu-card cursor-pointer hover:shadow-lg transition-shadow bg-purple-50 border-purple-200"
              onClick={() => setHelpModalOpen(true)}>
          <CardContent className="p-4 text-center">
            <h4 className="font-medium text-purple-800 mb-1">Request 1:1 Help</h4>
            <p className="text-sm text-purple-600">Schedule time with a teacher for individual support</p>
          </CardContent>
        </Card>
      </div>
      <HelpRequestModal isOpen={helpModalOpen} onClose={() => setHelpModalOpen(false)} studentId={user?.id || 1} />
    </div>
  );
}