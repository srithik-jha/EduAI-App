import { useState, useEffect } from "react";

export function useAccessibility() {
  const [showControls, setShowControls] = useState(false);
  const [isAccessibilityMode, setIsAccessibilityMode] = useState(false);
  const [fontSize, setFontSize] = useState(16);

  // Load saved preferences on mount
  useEffect(() => {
    const savedAccessibilityMode = localStorage.getItem("accessibility-mode") === "true";
    const savedFontSize = parseInt(localStorage.getItem("font-size") || "16");
    
    setIsAccessibilityMode(savedAccessibilityMode);
    setFontSize(savedFontSize);
    
    // Apply saved settings
    if (savedAccessibilityMode) {
      document.body.classList.add("accessibility-mode");
    }
    document.body.style.fontSize = `${savedFontSize}px`;
  }, []);

  const toggleAccessibilityControls = () => {
    setShowControls(prev => !prev);
  };

  const toggleHighContrast = () => {
    const newMode = !isAccessibilityMode;
    setIsAccessibilityMode(newMode);
    
    if (newMode) {
      document.body.classList.add("accessibility-mode");
    } else {
      document.body.classList.remove("accessibility-mode");
    }
    
    localStorage.setItem("accessibility-mode", newMode.toString());
  };

  const increaseFontSize = () => {
    if (fontSize < 24) {
      const newSize = fontSize + 2;
      setFontSize(newSize);
      document.body.style.fontSize = `${newSize}px`;
      localStorage.setItem("font-size", newSize.toString());
    }
  };

  const decreaseFontSize = () => {
    if (fontSize > 12) {
      const newSize = fontSize - 2;
      setFontSize(newSize);
      document.body.style.fontSize = `${newSize}px`;
      localStorage.setItem("font-size", newSize.toString());
    }
  };

  const resetAccessibility = () => {
    setIsAccessibilityMode(false);
    setFontSize(16);
    document.body.classList.remove("accessibility-mode");
    document.body.style.fontSize = "16px";
    localStorage.removeItem("accessibility-mode");
    localStorage.removeItem("font-size");
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Alt + C for contrast toggle
      if (event.altKey && event.key === "c") {
        event.preventDefault();
        toggleHighContrast();
      }
      
      // Alt + = for increase font size
      if (event.altKey && event.key === "=") {
        event.preventDefault();
        increaseFontSize();
      }
      
      // Alt + - for decrease font size
      if (event.altKey && event.key === "-") {
        event.preventDefault();
        decreaseFontSize();
      }
      
      // Alt + A for accessibility controls
      if (event.altKey && event.key === "a") {
        event.preventDefault();
        toggleAccessibilityControls();
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [fontSize]);

  // Announce changes to screen readers
  const announceChange = (message: string) => {
    const announcement = document.createElement("div");
    announcement.setAttribute("aria-live", "polite");
    announcement.setAttribute("aria-atomic", "true");
    announcement.style.position = "absolute";
    announcement.style.left = "-10000px";
    announcement.style.width = "1px";
    announcement.style.height = "1px";
    announcement.style.overflow = "hidden";
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  };

  // Enhanced toggle functions with announcements
  const toggleHighContrastWithAnnouncement = () => {
    toggleHighContrast();
    announceChange(
      isAccessibilityMode 
        ? "High contrast mode disabled" 
        : "High contrast mode enabled"
    );
  };

  const increaseFontSizeWithAnnouncement = () => {
    if (fontSize < 24) {
      increaseFontSize();
      announceChange(`Font size increased to ${fontSize + 2} pixels`);
    } else {
      announceChange("Font size is already at maximum");
    }
  };

  const decreaseFontSizeWithAnnouncement = () => {
    if (fontSize > 12) {
      decreaseFontSize();
      announceChange(`Font size decreased to ${fontSize - 2} pixels`);
    } else {
      announceChange("Font size is already at minimum");
    }
  };

  return {
    showControls,
    isAccessibilityMode,
    fontSize,
    toggleAccessibilityControls,
    toggleHighContrast: toggleHighContrastWithAnnouncement,
    increaseFontSize: increaseFontSizeWithAnnouncement,
    decreaseFontSize: decreaseFontSizeWithAnnouncement,
    resetAccessibility,
    announceChange
  };
}
