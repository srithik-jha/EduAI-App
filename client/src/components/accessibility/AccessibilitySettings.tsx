import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAccessibility } from './AccessibilityProvider';
import { 
  Accessibility, 
  Volume2, 
  Mic, 
  Eye, 
  Type, 
  Palette, 
  Languages, 
  Keyboard, 
  Headphones,
  Settings,
  HelpCircle,
  RotateCcw,
  Check,
  X,
  Play,
  Square
} from 'lucide-react';

export default function AccessibilitySettings() {
  const { settings, updateSettings, speak, stopSpeaking, isSpeaking, startListening, stopListening, isListening, t } = useAccessibility();
  const { toast } = useToast();
  const [showHelp, setShowHelp] = useState(false);
  const [testText, setTestText] = useState('');

  const handleSave = () => {
    toast({
      title: t('accessibility.success.settings'),
      description: 'Your accessibility settings have been saved.',
    });
  };

  const handleReset = () => {
    updateSettings({
      ttsEnabled: true,
      ttsRate: 1.0,
      ttsVolume: 0.8,
      sttEnabled: true,
      highContrast: false,
      fontSize: 'medium',
      colorblindMode: 'none',
      simplifiedMode: false,
      voiceNavigation: false,
      language: 'en',
      screenReaderMode: false,
    });
    toast({
      title: t('accessibility.success.reset'),
      description: 'Settings have been reset to default.',
    });
  };

  const testTTS = () => {
    const testMessage = t('accessibility.test.tts');
    speak(testMessage);
  };

  const testSTT = () => {
    if (isListening) {
      stopListening();
      return;
    }

    startListening(
      (text) => {
        setTestText(text);
        toast({
          title: 'Speech Recognized',
          description: `You said: "${text}"`,
        });
      },
      (error) => {
        toast({
          title: t('accessibility.error.stt'),
          description: error,
          variant: 'destructive',
        });
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Accessibility className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{t('accessibility.title')}</h1>
            <p className="text-slate-600">Customize your learning experience for better accessibility</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowHelp(true)}>
            <HelpCircle className="w-4 h-4 mr-2" />
            {t('accessibility.help')}
          </Button>
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="w-4 h-4 mr-2" />
            {t('accessibility.reset')}
          </Button>
          <Button onClick={handleSave}>
            <Check className="w-4 h-4 mr-2" />
            {t('accessibility.save')}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="speech" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="speech" className="flex items-center gap-2">
            <Volume2 className="w-4 h-4" />
            Speech
          </TabsTrigger>
          <TabsTrigger value="visual" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Visual
          </TabsTrigger>
          <TabsTrigger value="navigation" className="flex items-center gap-2">
            <Keyboard className="w-4 h-4" />
            Navigation
          </TabsTrigger>
          <TabsTrigger value="language" className="flex items-center gap-2">
            <Languages className="w-4 h-4" />
            Language
          </TabsTrigger>
          <TabsTrigger value="advanced" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Advanced
          </TabsTrigger>
        </TabsList>

        {/* Speech Settings */}
        <TabsContent value="speech" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Text-to-Speech */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Volume2 className="w-5 h-5 text-blue-600" />
                  {t('accessibility.tts.enabled')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enable TTS</span>
                  <Switch
                    checked={settings.ttsEnabled}
                    onCheckedChange={(checked) => updateSettings({ ttsEnabled: checked })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('accessibility.tts.rate')}</label>
                  <Slider
                    value={[settings.ttsRate]}
                    onValueChange={([value]) => updateSettings({ ttsRate: value })}
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Slow</span>
                    <span>{settings.ttsRate.toFixed(1)}x</span>
                    <span>Fast</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('accessibility.tts.volume')}</label>
                  <Slider
                    value={[settings.ttsVolume]}
                    onValueChange={([value]) => updateSettings({ ttsVolume: value })}
                    min={0}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Quiet</span>
                    <span>{Math.round(settings.ttsVolume * 100)}%</span>
                    <span>Loud</span>
                  </div>
                </div>

                <Button onClick={testTTS} disabled={!settings.ttsEnabled || isSpeaking}>
                  {isSpeaking ? (
                    <>
                      <Square className="w-4 h-4 mr-2" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      {t('accessibility.tts.test')}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Speech-to-Text */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="w-5 h-5 text-green-600" />
                  {t('accessibility.stt.enabled')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enable STT</span>
                  <Switch
                    checked={settings.sttEnabled}
                    onCheckedChange={(checked) => updateSettings({ sttEnabled: checked })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('accessibility.stt.language')}</label>
                  <Select
                    value={settings.sttLanguage}
                    onValueChange={(value) => updateSettings({ sttLanguage: value })}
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

                <Button 
                  onClick={testSTT} 
                  disabled={!settings.sttEnabled}
                  className={isListening ? 'bg-red-600 hover:bg-red-700' : ''}
                >
                  {isListening ? (
                    <>
                      <Square className="w-4 h-4 mr-2" />
                      {t('accessibility.listening')}
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 mr-2" />
                      {t('accessibility.stt.test')}
                    </>
                  )}
                </Button>

                {testText && (
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-green-800">
                      <strong>Recognized:</strong> {testText}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Visual Settings */}
        <TabsContent value="visual" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* High Contrast */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-purple-600" />
                  {t('accessibility.high-contrast')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enable High Contrast</span>
                  <Switch
                    checked={settings.highContrast}
                    onCheckedChange={(checked) => updateSettings({ highContrast: checked })}
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600">
                    High contrast mode increases the contrast between text and background colors for better readability.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Font Size */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="w-5 h-5 text-orange-600" />
                  {t('accessibility.font-size')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select
                  value={settings.fontSize}
                  onValueChange={(value: any) => updateSettings({ fontSize: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">{t('accessibility.small')}</SelectItem>
                    <SelectItem value="medium">{t('accessibility.medium')}</SelectItem>
                    <SelectItem value="large">{t('accessibility.large')}</SelectItem>
                    <SelectItem value="extra-large">{t('accessibility.extra-large')}</SelectItem>
                  </SelectContent>
                </Select>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className={`text-sm text-slate-600 ${settings.fontSize === 'small' ? 'text-sm' : settings.fontSize === 'large' ? 'text-lg' : settings.fontSize === 'extra-large' ? 'text-xl' : 'text-base'}`}>
                    This is how your text will appear with the selected font size.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Colorblind Mode */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-pink-600" />
                  {t('accessibility.colorblind-mode')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select
                  value={settings.colorblindMode}
                  onValueChange={(value: any) => updateSettings({ colorblindMode: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('accessibility.none')}</SelectItem>
                    <SelectItem value="protanopia">{t('accessibility.protanopia')}</SelectItem>
                    <SelectItem value="deuteranopia">{t('accessibility.deuteranopia')}</SelectItem>
                    <SelectItem value="tritanopia">{t('accessibility.tritanopia')}</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <div className="w-8 h-8 bg-red-500 rounded"></div>
                  <div className="w-8 h-8 bg-green-500 rounded"></div>
                  <div className="w-8 h-8 bg-blue-500 rounded"></div>
                  <div className="w-8 h-8 bg-yellow-500 rounded"></div>
                </div>
              </CardContent>
            </Card>

            {/* Simplified Mode */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-indigo-600" />
                  {t('accessibility.simplified-mode')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enable Simplified Mode</span>
                  <Switch
                    checked={settings.simplifiedMode}
                    onCheckedChange={(checked) => updateSettings({ simplifiedMode: checked })}
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600">
                    Simplified mode reduces visual complexity and focuses on essential content for better cognitive accessibility.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Navigation Settings */}
        <TabsContent value="navigation" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Voice Navigation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Headphones className="w-5 h-5 text-teal-600" />
                  {t('accessibility.voice-navigation')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enable Voice Navigation</span>
                  <Switch
                    checked={settings.voiceNavigation}
                    onCheckedChange={(checked) => updateSettings({ voiceNavigation: checked })}
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600">
                    Voice navigation allows you to control the app using voice commands.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Keyboard Navigation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Keyboard className="w-5 h-5 text-cyan-600" />
                  {t('accessibility.keyboard-nav')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enable Keyboard Navigation</span>
                  <Switch
                    checked={settings.keyboardNavigation}
                    onCheckedChange={(checked) => updateSettings({ keyboardNavigation: checked })}
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600">
                    Keyboard navigation allows you to navigate the app using only the keyboard.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Language Settings */}
        <TabsContent value="language" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Languages className="w-5 h-5 text-blue-600" />
                {t('accessibility.language')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                value={settings.language}
                onValueChange={(value: any) => updateSettings({ language: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">{t('accessibility.english')}</SelectItem>
                  <SelectItem value="es">{t('accessibility.spanish')}</SelectItem>
                  <SelectItem value="zh">{t('accessibility.mandarin')}</SelectItem>
                  <SelectItem value="fr">{t('accessibility.french')}</SelectItem>
                  <SelectItem value="de">{t('accessibility.german')}</SelectItem>
                </SelectContent>
              </Select>
              <div className="p-4 bg-slate-100 rounded-lg">
                <p className="text-sm text-slate-600">
                  Changing the language will update the interface text and speech recognition language.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Settings */}
        <TabsContent value="advanced" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Screen Reader Mode */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Headphones className="w-5 h-5 text-violet-600" />
                  {t('accessibility.screen-reader')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enable Screen Reader Mode</span>
                  <Switch
                    checked={settings.screenReaderMode}
                    onCheckedChange={(checked) => updateSettings({ screenReaderMode: checked })}
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600">
                    Screen reader mode provides enhanced ARIA labels and navigation for screen reader users.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Reduced Motion */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-amber-600" />
                  {t('accessibility.reduced-motion')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Reduce Motion</span>
                  <Switch
                    checked={settings.reducedMotion}
                    onCheckedChange={(checked) => updateSettings({ reducedMotion: checked })}
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600">
                    Reduces animations and motion effects for users who are sensitive to movement.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Show Animations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="w-5 h-5 text-emerald-600" />
                  {t('accessibility.show-animations')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Show Animations</span>
                  <Switch
                    checked={settings.showAnimations}
                    onCheckedChange={(checked) => updateSettings({ showAnimations: checked })}
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600">
                    Controls whether animations and transitions are displayed throughout the app.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* ARIA Labels */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Accessibility className="w-5 h-5 text-rose-600" />
                  {t('accessibility.aria-labels')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Enable ARIA Labels</span>
                  <Switch
                    checked={settings.ariaLabels}
                    onCheckedChange={(checked) => updateSettings({ ariaLabels: checked })}
                  />
                </div>
                <div className="p-4 bg-slate-100 rounded-lg">
                  <p className="text-sm text-slate-600">
                    ARIA labels provide additional context for screen readers and assistive technologies.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Help Dialog */}
      <Dialog open={showHelp} onOpenChange={setShowHelp}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              {t('accessibility.help')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-2">Text-to-Speech</h3>
              <p className="text-sm text-slate-600 mb-2">
                Text-to-speech reads content aloud, helping students with reading difficulties or visual impairments.
              </p>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Adjust speech rate for comfortable listening</li>
                <li>• Control volume levels</li>
                <li>• Test the feature with the test button</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Speech-to-Text</h3>
              <p className="text-sm text-slate-600 mb-2">
                Speech-to-text converts spoken words into text, useful for students with writing difficulties.
              </p>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Speak clearly and at a normal pace</li>
                <li>• Choose your preferred language</li>
                <li>• Use for quizzes, assignments, and AI tutor conversations</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Visual Accessibility</h3>
              <p className="text-sm text-slate-600 mb-2">
                Visual settings help students with visual impairments or preferences.
              </p>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• High contrast mode for better readability</li>
                <li>• Adjustable font sizes</li>
                <li>• Colorblind-friendly themes</li>
                <li>• Simplified mode for reduced cognitive load</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Navigation</h3>
              <p className="text-sm text-slate-600 mb-2">
                Navigation options for different accessibility needs.
              </p>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Voice navigation for hands-free control</li>
                <li>• Keyboard navigation for motor impairments</li>
                <li>• Screen reader compatibility</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2">Language Support</h3>
              <p className="text-sm text-slate-600 mb-2">
                Multilingual support for diverse student populations.
              </p>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Interface available in multiple languages</li>
                <li>• Speech recognition in different languages</li>
                <li>• Text-to-speech in native languages</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 