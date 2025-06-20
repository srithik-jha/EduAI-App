import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAccessibility } from "@/hooks/useAccessibility";
import { Contrast, ZoomIn, ZoomOut } from "lucide-react";

export default function AccessibilityControls() {
  const { 
    showControls, 
    isAccessibilityMode, 
    fontSize, 
    toggleHighContrast, 
    increaseFontSize, 
    decreaseFontSize 
  } = useAccessibility();

  if (!showControls) return null;

  return (
    <div className="fixed top-4 right-4 z-50">
      <Card className="shadow-lg">
        <CardContent className="p-3">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={isAccessibilityMode ? "default" : "outline"}
              onClick={toggleHighContrast}
              className="text-xs"
              title="Toggle High Contrast Mode"
            >
              <Contrast className="w-3 h-3 mr-1" />
              High Contrast
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={increaseFontSize}
              className="text-xs"
              title="Increase Font Size"
              disabled={fontSize >= 24}
            >
              <ZoomIn className="w-3 h-3 mr-1" />
              Text +
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={decreaseFontSize}
              className="text-xs"
              title="Decrease Font Size"
              disabled={fontSize <= 12}
            >
              <ZoomOut className="w-3 h-3 mr-1" />
              Text -
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
