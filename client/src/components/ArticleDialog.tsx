import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, BookOpen, X, Brain, Sparkles, Zap, Target } from "lucide-react";

interface ArticleDialogProps {
  isOpen: boolean;
  onClose: () => void;
  topic: string;
  audience?: 'student' | 'parent';
}

export default function ArticleDialog({ isOpen, onClose, topic, audience = 'student' }: ArticleDialogProps) {
  const { data: article, isLoading, error } = useQuery({
    queryKey: ["/api/articles", topic, audience],
    queryFn: () => fetch(`/api/articles/${encodeURIComponent(topic)}?audience=${audience}`).then(res => res.json()),
    enabled: isOpen && !!topic,
  });

  const formatContent = (content: string) => {
    // Split content into paragraphs and format with basic styling
    return content.split('\n\n').map((paragraph, index) => {
      if (paragraph.startsWith('#')) {
        // Handle headings
        const heading = paragraph.replace(/^#+\s*/, '');
        return (
          <h3 key={index} className="text-lg font-semibold text-slate-800 mt-6 mb-3 first:mt-0">
            {heading}
          </h3>
        );
      }
      return (
        <p key={index} className="text-slate-700 mb-4 leading-relaxed">
          {paragraph}
        </p>
      );
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader className="pb-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <DialogTitle className="text-xl font-bold text-slate-800 mb-2">
                {article?.title || topic}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-4 text-sm text-slate-600">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {article?.readingTime || "Loading..."}
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  {audience === 'student' ? 'Student Guide' : 'Parent Resource'}
                </div>
              </DialogDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="shrink-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 max-h-[calc(90vh-120px)]">
          <div className="p-6">
            {isLoading && (
              <div className="flex flex-col items-center justify-center py-16 space-y-6">
                <div className="relative">
                  <Brain className="w-16 h-16 text-purple-500 animate-pulse" />
                  <div className="absolute -top-2 -right-2 animate-bounce">
                    <Sparkles className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div className="absolute -bottom-2 -left-2 animate-bounce" style={{animationDelay: '0.5s'}}>
                    <Zap className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="absolute top-1/2 -right-4 animate-bounce" style={{animationDelay: '1s'}}>
                    <Target className="w-4 h-4 text-green-400" />
                  </div>
                </div>
                
                <div className="text-center space-y-3">
                  <h3 className="text-xl font-semibold text-slate-800">AI is crafting your article...</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-center space-x-2 text-sm text-slate-600">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                      <span>Analyzing topic and audience</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2 text-sm text-slate-600" style={{animationDelay: '1s'}}>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      <span>Generating engaging content</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2 text-sm text-slate-600" style={{animationDelay: '2s'}}>
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span>Adding interactive elements</span>
                    </div>
                  </div>
                  
                  <div className="w-64 mx-auto">
                    <div className="bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-full rounded-full animate-pulse" style={{width: '75%'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {error && (
              <div className="text-center py-8">
                <p className="text-slate-600 mb-4">Unable to generate article at this time.</p>
                <Button onClick={() => window.location.reload()} variant="outline">
                  Try Again
                </Button>
              </div>
            )}

            {article && !isLoading && (
              <div className="prose prose-slate max-w-none">
                {formatContent(article.content)}
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}