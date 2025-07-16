import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Bell, BellOff, Settings, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface NotificationSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationSettings({ isOpen, onClose }: NotificationSettingsProps) {
  const [settings, setSettings] = useState(() => {
    // Load settings from localStorage with defaults
    const saved = localStorage.getItem('notificationSettings');
    const defaults = {
      agentNotifications: true,
      studyReminders: true,
      wellnessAlerts: true,
      achievementCelebrations: true,
      lessonUpdates: true,
      gradingNotifications: true,
      soundEnabled: true,
      autoDismiss: true,
    };
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  });

  const { toast, clearAll } = useToast();

  const handleSettingChange = (key: keyof typeof settings, value: boolean) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    // Save to localStorage
    localStorage.setItem('notificationSettings', JSON.stringify(newSettings));
    
    // Also save individual settings for easy access
    localStorage.setItem(key as string, value.toString());
    
    if (!value) {
      // If disabling agent notifications, clear any existing ones
      if (key === 'agentNotifications') {
        clearAll();
      }
    }
  };

  const handleClearAll = () => {
    clearAll();
    toast({
      title: "Notifications Cleared",
      description: "All notifications have been dismissed.",
    });
  };

  const handleTestNotification = () => {
    toast({
      title: "Test Notification",
      description: "This is a test notification to verify your settings.",
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[200]">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Notification Settings
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="agent-notifications" className="flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Agent Notifications
              </Label>
              <Switch
                id="agent-notifications"
                checked={settings.agentNotifications}
                onCheckedChange={(checked) => handleSettingChange('agentNotifications', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="study-reminders">Study Reminders</Label>
              <Switch
                id="study-reminders"
                checked={settings.studyReminders}
                onCheckedChange={(checked) => handleSettingChange('studyReminders', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="wellness-alerts">Wellness Alerts</Label>
              <Switch
                id="wellness-alerts"
                checked={settings.wellnessAlerts}
                onCheckedChange={(checked) => handleSettingChange('wellnessAlerts', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="achievement-celebrations">Achievement Celebrations</Label>
              <Switch
                id="achievement-celebrations"
                checked={settings.achievementCelebrations}
                onCheckedChange={(checked) => handleSettingChange('achievementCelebrations', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="lesson-updates">Lesson Updates</Label>
              <Switch
                id="lesson-updates"
                checked={settings.lessonUpdates}
                onCheckedChange={(checked) => handleSettingChange('lessonUpdates', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="grading-notifications">Grading Notifications</Label>
              <Switch
                id="grading-notifications"
                checked={settings.gradingNotifications}
                onCheckedChange={(checked) => handleSettingChange('gradingNotifications', checked)}
              />
            </div>
          </div>
          
          <Separator />
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="sound-enabled">Sound Effects</Label>
              <Switch
                id="sound-enabled"
                checked={settings.soundEnabled}
                onCheckedChange={(checked) => handleSettingChange('soundEnabled', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-dismiss">Auto-dismiss (5s)</Label>
              <Switch
                id="auto-dismiss"
                checked={settings.autoDismiss}
                onCheckedChange={(checked) => handleSettingChange('autoDismiss', checked)}
              />
            </div>
          </div>
          
          <Separator />
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClearAll} className="flex-1">
              <X className="w-4 h-4 mr-2" />
              Clear All
            </Button>
            <Button variant="outline" onClick={handleTestNotification} className="flex-1">
              <Bell className="w-4 h-4 mr-2" />
              Test
            </Button>
          </div>
          
          <div className="text-xs text-gray-500 text-center">
            Changes are saved automatically. Disable "Agent Notifications" to stop all agent-related notifications.
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 