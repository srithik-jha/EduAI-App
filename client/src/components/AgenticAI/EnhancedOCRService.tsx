import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Upload, 
  Camera, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  Download,
  Eye,
  Brain,
  Target,
  Clock,
  Star
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OCRResult {
  text: string;
  confidence: number;
  boundingBoxes: Array<{
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
  language: string;
  processingTime: number;
}

interface EnhancedOCRServiceProps {
  onTextExtracted?: (text: string) => void;
  onGradingComplete?: (result: any) => void;
}

const EnhancedOCRService: React.FC<EnhancedOCRServiceProps> = ({
  onTextExtracted,
  onGradingComplete
}) => {
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [manualText, setManualText] = useState('');
  const [answerKey, setAnswerKey] = useState('');
  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [gradingResult, setGradingResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const takePhoto = () => {
    // For web, we'll use the file input with camera capture
    if (fileInputRef.current) {
      fileInputRef.current.accept = "image/*";
      fileInputRef.current.capture = "environment";
      fileInputRef.current.click();
    }
  };

  const pickImage = () => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = "image/*";
      fileInputRef.current.click();
    }
  };

  const performOCR = async () => {
    if (!imageFile) {
      toast({
        title: "No Image",
        description: "Please select an image first.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];

        const response = await fetch('/api/ai/enhanced-ocr', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            image: base64,
            options: {
              language: 'en',
              enableTextDetection: true,
              enableHandwritingRecognition: true,
              enableMathRecognition: true,
              confidenceThreshold: 0.7,
            },
          }),
        });

        const data = await response.json();
        if (data.success) {
          setOcrResult(data.result);
          if (onTextExtracted) {
            onTextExtracted(data.result.text);
          }
          toast({
            title: "Success!",
            description: "Text extracted successfully!",
          });
        } else {
          throw new Error(data.error || 'OCR failed');
        }
      };
      reader.readAsDataURL(imageFile);
    } catch (error) {
      console.error('OCR Error:', error);
      toast({
        title: "Error",
        description: "Failed to extract text. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const gradeAssignment = async () => {
    if (!ocrResult?.text && !manualText) {
      toast({
        title: "No Text",
        description: "Please provide text to grade either through OCR or manual input.",
        variant: "destructive",
      });
      return;
    }

    if (!answerKey || !subject || !gradeLevel) {
      toast({
        title: "Missing Information",
        description: "Please provide answer key, subject, and grade level.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const textToGrade = manualText || ocrResult?.text || '';
      
      const response = await fetch('/api/ai/grade-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          extractedText: textToGrade,
          answerKey,
          subject,
          gradeLevel,
          studentId: '1', // Demo student ID
          ocrConfidence: ocrResult?.confidence || 0,
          processingTime: ocrResult?.processingTime || 0,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setGradingResult(data.result);
        if (onGradingComplete) {
          onGradingComplete(data.result);
        }
        toast({
          title: "Success!",
          description: "Assignment graded successfully!",
        });
      } else {
        throw new Error(data.error || 'Grading failed');
      }
    } catch (error) {
      console.error('Grading Error:', error);
      toast({
        title: "Error",
        description: "Failed to grade assignment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setImageFile(null);
    setImagePreview(null);
    setOcrResult(null);
    setManualText('');
    setAnswerKey('');
    setSubject('');
    setGradeLevel('');
    setGradingResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Enhanced OCR Service
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Image Upload Section */}
          <div className="space-y-4">
            <div className="flex gap-2">
              <Button onClick={pickImage} variant="outline" className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Upload Image
              </Button>
              <Button onClick={takePhoto} variant="outline" className="flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Take Photo
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {imagePreview && (
              <div className="space-y-2">
                <Label>Preview:</Label>
                <img 
                  src={imagePreview} 
                  alt="Uploaded" 
                  className="max-w-full h-48 object-contain border rounded-lg"
                />
                <Button onClick={performOCR} disabled={loading} className="w-full">
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 mr-2" />
                      Extract Text
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>

          {/* OCR Results */}
          {ocrResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  OCR Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    <span>Confidence: {(ocrResult.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>Time: {ocrResult.processingTime}ms</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Extracted Text:</Label>
                  <Textarea
                    value={ocrResult.text}
                    readOnly
                    className="min-h-[100px]"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Manual Text Input */}
          <div className="space-y-2">
            <Label>Or Enter Text Manually:</Label>
            <Textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Enter student work text here..."
              className="min-h-[100px]"
            />
          </div>

          {/* Grading Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Subject:</Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="math">Mathematics</SelectItem>
                  <SelectItem value="science">Science</SelectItem>
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="history">History</SelectItem>
                  <SelectItem value="geography">Geography</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Grade Level:</Label>
              <Select value={gradeLevel} onValueChange={setGradeLevel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(grade => (
                    <SelectItem key={grade} value={grade.toString()}>
                      Grade {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Answer Key:</Label>
              <Input
                value={answerKey}
                onChange={(e) => setAnswerKey(e.target.value)}
                placeholder="Enter correct answers..."
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button onClick={gradeAssignment} disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Grading...
                </>
              ) : (
                <>
                  <Star className="w-4 h-4 mr-2" />
                  Grade Assignment
                </>
              )}
            </Button>
            <Button onClick={clearAll} variant="outline">
              Clear All
            </Button>
          </div>

          {/* Grading Results */}
          {gradingResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Grading Results
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {gradingResult.score}%
                    </div>
                    <div className="text-sm text-green-600">Score</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {gradingResult.grade}
                    </div>
                    <div className="text-sm text-blue-600">Grade</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Feedback:</Label>
                  <div className="p-3 bg-gray-50 rounded-lg text-sm">
                    {gradingResult.feedback}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedOCRService; 