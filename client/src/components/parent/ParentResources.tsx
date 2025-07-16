import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Brain, ArrowRight, Download, Share, Star } from "lucide-react";
import ArticleDialog from "@/components/ArticleDialog";

export default function ParentResources() {
  const [articleDialog, setArticleDialog] = useState<{isOpen: boolean, topic: string}>({isOpen: false, topic: ""});
  const [liveEducation, setLiveEducation] = useState<any[]>([]);
  const [liveWellness, setLiveWellness] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const resourceCategories = [
    {
      id: "academic",
      title: "Academic Support",
      description: "Help your child succeed in their studies",
      topics: [
        "Supporting Your Child's Learning",
        "Homework Help Strategies", 
        "Study Skills Development",
        "Test Preparation Tips",
        "Subject-Specific Support"
      ],
      color: "blue"
    },
    {
      id: "wellbeing",
      title: "Mental Health & Wellbeing",
      description: "Support your child's emotional development",
      topics: [
        "Test Anxiety Management",
        "Building Self-Confidence",
        "Stress Management Techniques",
        "Emotional Intelligence Development",
        "Mindfulness for Students"
      ],
      color: "purple"
    },
    {
      id: "communication",
      title: "Communication & Relationships",
      description: "Strengthen your relationship with your child",
      topics: [
        "Improving Parent-Child Communication",
        "Active Listening Techniques",
        "Setting Healthy Boundaries",
        "Building Trust and Connection",
        "Conflict Resolution Skills"
      ],
      color: "green"
    },
    {
      id: "technology",
      title: "Digital Learning & Safety",
      description: "Navigate the digital learning landscape",
      topics: [
        "Digital Learning Tools",
        "Online Safety Guidelines",
        "Screen Time Management",
        "AI Learning Assistants",
        "Educational Technology Guide"
      ],
      color: "cyan"
    }
  ];

  const featuredResources = [
    {
      id: 1,
      title: "The Parent's Guide to Supporting STEM Learning",
      description: "Practical strategies to help your child excel in science, technology, engineering, and math",
      category: "Academic Support",
      readTime: "15 min read",
      rating: 4.8,
      downloads: 1250
    },
    {
      id: 2,
      title: "Recognizing and Managing Academic Stress",
      description: "How to identify signs of academic stress and provide effective support",
      category: "Mental Health",
      readTime: "12 min read", 
      rating: 4.9,
      downloads: 980
    },
    {
      id: 3,
      title: "Building a Growth Mindset at Home",
      description: "Foster resilience and love of learning in your child",
      category: "Academic Support",
      readTime: "10 min read",
      rating: 4.7,
      downloads: 1450
    }
  ];

  const quickTips = [
    {
      id: 1,
      title: "Create a Dedicated Study Space",
      tip: "Set up a quiet, well-lit area free from distractions where your child can focus on homework and studying.",
      category: "Study Environment"
    },
    {
      id: 2,
      title: "Establish a Consistent Routine",
      tip: "Help your child develop regular study habits by setting consistent times for homework, breaks, and relaxation.",
      category: "Time Management"
    },
    {
      id: 3,
      title: "Celebrate Small Wins",
      tip: "Acknowledge your child's efforts and progress, not just the final results, to build confidence and motivation.",
      category: "Motivation"
    },
    {
      id: 4,
      title: "Stay Connected with Teachers",
      tip: "Regular communication with teachers helps you stay informed about your child's progress and any areas needing support.",
      category: "Communication"
    }
  ];

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([
      fetch("/api/resources?type=education").then(r => r.json()),
      fetch("/api/resources?type=wellness").then(r => r.json())
    ])
      .then(([edu, well]) => {
        setLiveEducation(edu);
        setLiveWellness(well);
        setLoading(false);
      })
      .catch((e) => {
        setError("Failed to load live resources");
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Parent Resources</h2>
        <p className="text-slate-600">Access expert guidance and practical tools to support your child's educational journey</p>
      </div>

      {/* Featured Resources */}
      <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
        <CardHeader>
          <CardTitle className="text-emerald-800">Featured Resources</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {featuredResources.map((resource) => (
            <div key={resource.id} className="p-4 bg-white rounded-lg border border-emerald-200">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-800 mb-1">{resource.title}</h4>
                  <p className="text-sm text-slate-600 mb-2">{resource.description}</p>
                  <div className="flex items-center space-x-4 text-xs text-slate-500">
                    <Badge variant="outline" className="text-emerald-700 border-emerald-300">
                      {resource.category}
                    </Badge>
                    <span>{resource.readTime}</span>
                    <div className="flex items-center space-x-1">
                      <Star className="w-3 h-3 text-yellow-500 fill-current" />
                      <span>{resource.rating}</span>
                    </div>
                    <span>{resource.downloads} downloads</span>
                  </div>
                </div>
                <div className="flex space-x-2 ml-4">
                  <Button size="sm" variant="outline">
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline">
                    <Share className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Resource Categories */}
      <div className="grid md:grid-cols-2 gap-6">
        {resourceCategories.map((category) => (
          <Card key={category.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg bg-${category.color}-100`}>
                  <BookOpen className={`w-5 h-5 text-${category.color}-600`} />
                </div>
                <div>
                  <CardTitle className="text-lg">{category.title}</CardTitle>
                  <p className="text-sm text-slate-600">{category.description}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {category.topics.map((topic, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-4 h-4 text-slate-600" />
                    <span className="text-sm font-medium text-slate-800">{topic}</span>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-6 px-2"
                    onClick={() => setArticleDialog({isOpen: true, topic: topic})}
                  >
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Tips for Parents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {quickTips.map((tip) => (
              <div key={tip.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-slate-800">{tip.title}</h4>
                  <Badge variant="outline" className="text-xs">{tip.category}</Badge>
                </div>
                <p className="text-sm text-slate-600">{tip.tip}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Resource Library */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Resources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <button className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors text-left">
              <BookOpen className="w-6 h-6 text-blue-600 mb-2" />
              <h4 className="font-medium text-slate-800">Research Articles</h4>
              <p className="text-sm text-slate-600">Evidence-based parenting insights</p>
            </button>
            <button className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors text-left">
              <Brain className="w-6 h-6 text-blue-600 mb-2" />
              <h4 className="font-medium text-slate-800">Video Tutorials</h4>
              <p className="text-sm text-slate-600">Step-by-step guidance videos</p>
            </button>
            <button className="p-4 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors text-left">
              <Share className="w-6 h-6 text-blue-600 mb-2" />
              <h4 className="font-medium text-slate-800">Parent Community</h4>
              <p className="text-sm text-slate-600">Connect with other parents</p>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Personalized Recommendations */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 rounded-lg bg-blue-100">
              <Brain className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-800">Personalized for Alex</h3>
              <p className="text-sm text-blue-600">Resources tailored to your child's current needs</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="p-3 bg-white rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-1">Recommended: Math Support Strategies</h4>
              <p className="text-sm text-blue-600">Based on Alex's recent math progress, these resources can help maintain momentum</p>
              <Button 
                size="sm" 
                className="mt-2 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => setArticleDialog({isOpen: true, topic: "Math Support Strategies"})}
              >
                Read Now
              </Button>
            </div>
            <div className="p-3 bg-white rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-1">Suggested: Managing Academic Stress</h4>
              <p className="text-sm text-blue-600">Help Alex develop healthy coping strategies for academic challenges</p>
              <Button 
                size="sm" 
                className="mt-2 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => setArticleDialog({isOpen: true, topic: "Managing Academic Stress"})}
              >
                Read Now
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Education Resources */}
      <Card>
        <CardHeader>
          <CardTitle>Live Education Resources</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div>Loading...</div>
          ) : error ? (
            <div className="text-red-500">{error}</div>
          ) : (
            <div className="space-y-3">
              {liveEducation.map((res, i) => (
                <a key={i} href={res.url} target="_blank" rel="noopener noreferrer" className="block p-3 border border-slate-200 rounded-lg hover:bg-blue-50 transition-colors">
                  <h4 className="font-medium text-blue-800 mb-1">{res.title}</h4>
                  <p className="text-sm text-slate-600">{res.description}</p>
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Live Wellness Resources */}
      <Card>
        <CardHeader>
          <CardTitle>Live Wellness Resources</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div>Loading...</div>
          ) : error ? (
            <div className="text-red-500">{error}</div>
          ) : (
            <div className="space-y-3">
              {liveWellness.map((res, i) => (
                <a key={i} href={res.url} target="_blank" rel="noopener noreferrer" className="block p-3 border border-slate-200 rounded-lg hover:bg-purple-50 transition-colors">
                  <h4 className="font-medium text-purple-800 mb-1">{res.title}</h4>
                  <p className="text-sm text-slate-600">{res.description}</p>
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ArticleDialog
        isOpen={articleDialog.isOpen}
        onClose={() => setArticleDialog({isOpen: false, topic: ""})}
        topic={articleDialog.topic}
        audience="parent"
      />
    </div>
  );
}