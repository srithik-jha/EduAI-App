import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Heart, 
  Coins, 
  BookOpen, 
  FileText,
  Zap,
  Sparkles,
  MessageSquare,
  X,
  Minimize2,
  Maximize2
} from "lucide-react";

export interface AgentWidgetProps {
  icon: React.ReactElement;
  label: string;
  type: 'study' | 'wellness' | 'rewards' | 'lesson' | 'grading' | 'general' | 'social';
  onClick?: () => void;
  children?: React.ReactNode;
}

export const AgentWidget: React.FC<AgentWidgetProps> = ({ icon, label, type, onClick, children }) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const getAgentIcon = () => {
    switch (type) {
      case 'study': return Brain;
      case 'wellness': return Heart;
      case 'rewards': return Coins;
      case 'lesson': return BookOpen;
      case 'grading': return FileText;
      default: return Brain;
    }
  };

  const getStatusColor = () => {
    switch (type) {
      case 'study': return 'bg-green-500';
      case 'wellness': return 'bg-blue-500';
      case 'rewards': return 'bg-yellow-500';
      case 'lesson': return 'bg-purple-500';
      case 'grading': return 'bg-orange-500';
      case 'general': return 'bg-gray-500';
      case 'social': return 'bg-pink-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (type) {
      case 'study': return 'Study';
      case 'wellness': return 'Wellness';
      case 'rewards': return 'Rewards';
      case 'lesson': return 'Lesson';
      case 'grading': return 'Grading';
      case 'general': return 'General';
      case 'social': return 'Social';
      default: return 'General';
    }
  };

  const IconComponent = getAgentIcon();

  if (isMinimized) {
    return (
      <div className={`fixed bottom-4 right-4 z-50`}>
        <Button
          onClick={() => setIsMinimized(false)}
          size="sm"
          className="bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 shadow-lg"
        >
          {icon}
        </Button>
      </div>
    );
  }

  if (isExpanded) {
    return (
      <div className={`fixed bottom-4 right-4 z-50 w-80 bg-white border-2 border-blue-200 rounded-lg shadow-xl`}>
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <IconComponent className="w-5 h-5 text-blue-500" />
              <h3 className="font-semibold text-blue-800">{label}</h3>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(false)}
              >
                <Minimize2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(true)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-3">
            {children}
            
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${getStatusColor()} animate-pulse`}></div>
              <span className="text-xs text-gray-500">{getStatusText()}</span>
            </div>
            
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                onClick={onClick}
              >
                <Sparkles className="w-3 h-3 mr-1" />
                Activate
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onClick}
              >
                <MessageSquare className="w-3 h-3 mr-1" />
                Chat
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50`}>
      <div className="bg-white border-2 border-blue-200 rounded-lg shadow-lg p-3 w-64">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <IconComponent className="w-4 h-4 text-blue-500" />
            <h4 className="font-medium text-sm text-blue-800">{label}</h4>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(true)}
            >
              <Maximize2 className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(true)}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${getStatusColor()} animate-pulse`}></div>
            <span className="text-xs text-gray-500">{getStatusText()}</span>
          </div>
          
          <Button
            size="sm"
            className="bg-blue-500 hover:bg-blue-600 text-white text-xs"
            onClick={onClick}
          >
            <Zap className="w-3 h-3 mr-1" />
            Use
          </Button>
        </div>
      </div>
    </div>
  );
}; 