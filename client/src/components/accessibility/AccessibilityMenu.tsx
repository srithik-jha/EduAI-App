import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accessibility, Volume2, Mic, Eye, Type, Palette, Languages, Headphones, Settings, Play, Square } from 'lucide-react';
import { useAccessibility } from '../../hooks/useAccessibility';

export default function AccessibilityMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { settings, speak, stopSpeaking, isSpeaking, updateSetting } = useAccessibility();

  const testTTS = () => {
    speak('Hello! This is a test of the text-to-speech feature.');
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2"
      >
        <Accessibility className="w-4 h-4" />
        Accessibility
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Accessibility className="w-5 h-5" />
              Accessibility Settings
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Text-to-Speech */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-blue-600" />
                  <span className="font-medium">Text-to-Speech</span>
                </div>
                <Switch
                  checked={settings.ttsEnabled}
                  onCheckedChange={(checked) => updateSetting('ttsEnabled', checked)}
                />
              </div>
              {settings.ttsEnabled && (
                <div className="space-y-2">
                  <label className="text-sm">Speech Rate</label>
                  <Slider
                    value={[settings.ttsRate]}
                    onValueChange={([value]) => updateSetting('ttsRate', value)}
                    min={0.5}
                    max={2.0}
                    step={0.1}
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Slow</span>
                    <span>{settings.ttsRate.toFixed(1)}x</span>
                    <span>Fast</span>
                  </div>
                  <label className="text-sm">Volume</label>
                  <Slider
                    value={[settings.ttsVolume]}
                    onValueChange={([value]) => updateSetting('ttsVolume', value)}
                    min={0}
                    max={1}
                    step={0.1}
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Quiet</span>
                    <span>{Math.round(settings.ttsVolume * 100)}%</span>
                    <span>Loud</span>
                  </div>
                  <Button size="sm" onClick={isSpeaking ? stopSpeaking : testTTS}>
                    {isSpeaking ? (
                      <>
                        <Square className="w-4 h-4 mr-2" /> Stop
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" /> Test TTS
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* Speech-to-Text */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 text-green-600" />
                  <span className="font-medium">Speech-to-Text</span>
                </div>
                <Switch
                  checked={settings.sttEnabled}
                  onCheckedChange={(checked) => updateSetting('sttEnabled', checked)}
                />
              </div>
              {settings.sttEnabled && (
                <div className="space-y-2">
                  <label className="text-sm">Recognition Language</label>
                  <Select
                    value={settings.sttLanguage}
                    onValueChange={(value: any) => updateSetting('sttLanguage', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="es-ES">Spanish (Spain)</SelectItem>
                      <SelectItem value="zh-CN">Chinese (Mandarin)</SelectItem>
                      <SelectItem value="fr-FR">French</SelectItem>
                      <SelectItem value="de-DE">German</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Visual Settings */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-purple-600" />
                  <span className="font-medium">High Contrast</span>
                </div>
                <Switch
                  checked={settings.highContrast}
                  onCheckedChange={(checked) => updateSetting('highContrast', checked)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Font Size</label>
                <Select
                  value={settings.fontSize}
                  onValueChange={(value: any) => updateSetting('fontSize', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                    <SelectItem value="extra-large">Extra Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Colorblind Mode</label>
                <Select
                  value={settings.colorblindMode}
                  onValueChange={(value: any) => updateSetting('colorblindMode', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="protanopia">Protanopia</SelectItem>
                    <SelectItem value="deuteranopia">Deuteranopia</SelectItem>
                    <SelectItem value="tritanopia">Tritanopia</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Simplified UI */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-indigo-600" />
                <span className="font-medium">Simplified UI</span>
              </div>
              <Switch
                checked={settings.simplifiedMode}
                onCheckedChange={(checked) => updateSetting('simplifiedMode', checked)}
              />
            </div>

            {/* Voice Navigation */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-teal-600" />
                <span className="font-medium">Voice Navigation</span>
              </div>
              <Switch
                checked={settings.voiceNavigation}
                onCheckedChange={(checked) => updateSetting('voiceNavigation', checked)}
              />
            </div>

            {/* Language */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Language</label>
              <Select
                value={settings.language}
                onValueChange={(value: any) => updateSetting('language', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="zh">Chinese (Mandarin)</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                  <SelectItem value="de">German</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Screen Reader Mode */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-violet-600" />
                <span className="font-medium">Screen Reader Mode</span>
              </div>
              <Switch
                checked={settings.screenReaderMode}
                onCheckedChange={(checked) => updateSetting('screenReaderMode', checked)}
              />
            </div>

            {/* ARIA Labels */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Accessibility className="w-4 h-4 text-rose-600" />
                <span className="font-medium">ARIA Labels</span>
              </div>
              <Switch
                checked={settings.ariaLabels}
                onCheckedChange={(checked) => updateSetting('ariaLabels', checked)}
              />
            </div>

            {/* Reduced Motion */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-amber-600" />
                <span className="font-medium">Reduced Motion</span>
              </div>
              <Switch
                checked={settings.reducedMotion}
                onCheckedChange={(checked) => updateSetting('reducedMotion', checked)}
              />
            </div>

            {/* Show Animations */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-emerald-600" />
                <span className="font-medium">Show Animations</span>
              </div>
              <Switch
                checked={settings.showAnimations}
                onCheckedChange={(checked) => updateSetting('showAnimations', checked)}
              />
            </div>

            <div className="pt-4 border-t">
              <p className="text-xs text-slate-600">
                These settings help make the app more accessible for all users. Changes are applied immediately.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
} 