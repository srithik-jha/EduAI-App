import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Add type declarations for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface AccessibilitySettings {
  ttsEnabled: boolean;
  ttsRate: number;
  ttsVolume: number;
  sttEnabled: boolean;
  sttLanguage: string;
  highContrast: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  colorblindMode: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  simplifiedMode: boolean;
  voiceNavigation: boolean;
  language: string;
  screenReaderMode: boolean;
  keyboardNavigation: boolean;
  reducedMotion: boolean;
  showAnimations: boolean;
  ariaLabels: boolean;
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSettings: (newSettings: Partial<AccessibilitySettings>) => void;
  speak: (text: string, options?: any) => void;
  stopSpeaking: () => void;
  isSpeaking: boolean;
  startListening: (onResult: (text: string) => void, onError: (error: string) => void) => void;
  stopListening: () => void;
  isListening: boolean;
  t: (key: string) => string;
  getAccessibleClassName: (baseClass: string) => string;
  announceToScreenReader: (message: string) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

interface AccessibilityProviderProps {
  children: React.ReactNode;
}

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>({
    ttsEnabled: true,
    ttsRate: 1.0,
    ttsVolume: 0.8,
    sttEnabled: true,
    sttLanguage: 'en-US',
    highContrast: false,
    fontSize: 'medium',
    colorblindMode: 'none',
    simplifiedMode: false,
    voiceNavigation: false,
    language: 'en',
    screenReaderMode: false,
    keyboardNavigation: false,
    reducedMotion: false,
    showAnimations: true,
    ariaLabels: true,
  });

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(null);
  const [speechRecognition, setSpeechRecognition] = useState<(() => any) | null>(null);

  // Initialize speech synthesis
  useEffect(() => {
    if ('speechSynthesis' in window) {
      setSpeechSynthesis(window.speechSynthesis);
    }
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    try {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognitionConstructor = window.SpeechRecognition || window.webkitSpeechRecognition;
        setSpeechRecognition(() => SpeechRecognitionConstructor);
      }
    } catch (error) {
      console.error('Failed to initialize speech recognition:', error);
      setSpeechRecognition(null);
    }
  }, []);

  // Apply accessibility settings to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Apply font size
    root.style.fontSize = settings.fontSize === 'small' ? '14px' : 
                         settings.fontSize === 'large' ? '18px' : 
                         settings.fontSize === 'extra-large' ? '20px' : '16px';
    
    // Apply high contrast
    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    
    // Apply colorblind mode
    root.setAttribute('data-colorblind', settings.colorblindMode);
    
    // Apply simplified mode
    if (settings.simplifiedMode) {
      root.classList.add('simplified-mode');
    } else {
      root.classList.remove('simplified-mode');
    }
    
    // Apply screen reader mode
    if (settings.screenReaderMode) {
      root.classList.add('screen-reader-mode');
    } else {
      root.classList.remove('screen-reader-mode');
    }
  }, [settings]);

  const updateSettings = useCallback((newSettings: Partial<AccessibilitySettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const speak = useCallback((text: string) => {
    if (!speechSynthesis || !settings.ttsEnabled) return;

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = settings.ttsRate;
    utterance.volume = settings.ttsVolume;
    utterance.lang = settings.language;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    speechSynthesis.speak(utterance);
  }, [speechSynthesis, settings.ttsEnabled, settings.ttsRate, settings.ttsVolume, settings.language]);

  const stopSpeaking = useCallback(() => {
    if (speechSynthesis) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [speechSynthesis]);

  const startListening = useCallback((
    onResult: (text: string) => void, 
    onError: (error: string) => void
  ) => {
    if (!speechRecognition || !settings.sttEnabled) {
      onError('Speech recognition not available');
      return;
    }

    try {
      if (!speechRecognition) {
        onError('Speech recognition not available');
        return;
      }
      const SpeechRecognitionConstructor = speechRecognition();
      const recognition = new SpeechRecognitionConstructor();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = settings.sttLanguage;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
      setIsListening(false);
      onError(event.error);
    };
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };

    recognition.start();
    } catch (error) {
      console.error('Speech recognition error:', error);
      onError('Failed to initialize speech recognition');
    }
  }, [speechRecognition, settings.sttEnabled, settings.sttLanguage]);

  const stopListening = useCallback(() => {
    if (speechRecognition) {
      // Speech recognition stops automatically after getting a result
      setIsListening(false);
    }
  }, [speechRecognition]);

  // Translation function
  const t = useCallback((key: string): string => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        'accessibility.title': 'Accessibility Settings',
        'accessibility.help': 'Help',
        'accessibility.reset': 'Reset',
        'accessibility.save': 'Save',
        'accessibility.tts.enabled': 'Text-to-Speech',
        'accessibility.tts.rate': 'Speech Rate',
        'accessibility.tts.volume': 'Volume',
        'accessibility.tts.test': 'Test TTS',
        'accessibility.stt.enabled': 'Speech-to-Text',
        'accessibility.stt.language': 'Language',
        'accessibility.stt.test': 'Test STT',
        'accessibility.listening': 'Listening...',
        'accessibility.high-contrast': 'High Contrast',
        'accessibility.font-size': 'Font Size',
        'accessibility.colorblind-mode': 'Colorblind Mode',
        'accessibility.simplified-mode': 'Simplified Mode',
        'accessibility.voice-navigation': 'Voice Navigation',
        'accessibility.screen-reader': 'Screen Reader',
        'accessibility.language': 'Language',
        'accessibility.small': 'Small',
        'accessibility.medium': 'Medium',
        'accessibility.large': 'Large',
        'accessibility.extra-large': 'Extra Large',
        'accessibility.none': 'None',
        'accessibility.protanopia': 'Protanopia',
        'accessibility.deuteranopia': 'Deuteranopia',
        'accessibility.tritanopia': 'Tritanopia',
        'accessibility.success.settings': 'Settings Saved',
        'accessibility.success.reset': 'Settings Reset',
        'accessibility.error.stt': 'Speech Recognition Error',
        'accessibility.test.tts': 'This is a test of the text-to-speech feature.',
      },
      es: {
        'accessibility.title': 'Configuración de Accesibilidad',
        'accessibility.help': 'Ayuda',
        'accessibility.reset': 'Restablecer',
        'accessibility.save': 'Guardar',
        'accessibility.tts.enabled': 'Texto a Voz',
        'accessibility.tts.rate': 'Velocidad de Habla',
        'accessibility.tts.volume': 'Volumen',
        'accessibility.tts.test': 'Probar TTS',
        'accessibility.stt.enabled': 'Voz a Texto',
        'accessibility.stt.language': 'Idioma',
        'accessibility.stt.test': 'Probar STT',
        'accessibility.listening': 'Escuchando...',
        'accessibility.high-contrast': 'Alto Contraste',
        'accessibility.font-size': 'Tamaño de Fuente',
        'accessibility.colorblind-mode': 'Modo Daltónico',
        'accessibility.simplified-mode': 'Modo Simplificado',
        'accessibility.voice-navigation': 'Navegación por Voz',
        'accessibility.screen-reader': 'Lector de Pantalla',
        'accessibility.language': 'Idioma',
        'accessibility.small': 'Pequeño',
        'accessibility.medium': 'Mediano',
        'accessibility.large': 'Grande',
        'accessibility.extra-large': 'Extra Grande',
        'accessibility.none': 'Ninguno',
        'accessibility.protanopia': 'Protanopía',
        'accessibility.deuteranopia': 'Deuteranopía',
        'accessibility.tritanopia': 'Tritanopía',
        'accessibility.success.settings': 'Configuración Guardada',
        'accessibility.success.reset': 'Configuración Restablecida',
        'accessibility.error.stt': 'Error de Reconocimiento de Voz',
        'accessibility.test.tts': 'Esta es una prueba de la función de texto a voz.',
      }
    };

    return translations[settings.language]?.[key] || key;
  }, [settings.language]);

  const getAccessibleClassName = useCallback((baseClass: string) => {
    let className = baseClass;
    
    if (settings.highContrast) {
      className += ' high-contrast';
    }
    
    if (settings.fontSize !== 'medium') {
      className += ` font-${settings.fontSize}`;
    }
    
    if (settings.simplifiedMode) {
      className += ' simplified';
    }
    
    return className;
  }, [settings]);

  const announceToScreenReader = useCallback((message: string) => {
    if (settings.screenReaderMode) {
      speak(message);
    }
  }, [settings.screenReaderMode, speak]);

  const value: AccessibilityContextType = {
    settings,
    updateSettings,
    speak,
    stopSpeaking,
    isSpeaking,
    startListening,
    stopListening,
    isListening,
    t,
    getAccessibleClassName,
    announceToScreenReader,
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}; 