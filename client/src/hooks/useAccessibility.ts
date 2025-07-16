import { useState, useEffect } from "react";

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
  language: 'en' | 'es' | 'zh' | 'fr' | 'de';
  screenReaderMode: boolean;
  ariaLabels: boolean;
  reducedMotion: boolean;
  showAnimations: boolean;
  showControls: boolean;
}

// Translation keys
const translations = {
  en: {
    'accessibility.title': 'Accessibility Settings',
    'accessibility.tts.enabled': 'Text-to-Speech',
    'accessibility.stt.enabled': 'Speech-to-Text',
    'accessibility.high-contrast': 'High Contrast',
    'accessibility.font-size': 'Font Size',
    'accessibility.colorblind-mode': 'Colorblind Mode',
    'accessibility.simplified-mode': 'Simplified Mode',
    'accessibility.voice-navigation': 'Voice Navigation',
    'accessibility.language': 'Language',
    'accessibility.screen-reader': 'Screen Reader Mode',
    'accessibility.save': 'Save Settings',
    'accessibility.reset': 'Reset to Default',
    'accessibility.tts.test': 'Test Text-to-Speech',
    'accessibility.stt.test': 'Test Speech-to-Text',
    'accessibility.help': 'Accessibility Help',
    'accessibility.close': 'Close',
    'accessibility.on': 'On',
    'accessibility.off': 'Off',
    'accessibility.small': 'Small',
    'accessibility.medium': 'Medium',
    'accessibility.large': 'Large',
    'accessibility.extra-large': 'Extra Large',
    'accessibility.none': 'None',
    'accessibility.protanopia': 'Red-Green Colorblind (Protanopia)',
    'accessibility.deuteranopia': 'Red-Green Colorblind (Deuteranopia)',
    'accessibility.tritanopia': 'Blue-Yellow Colorblind (Tritanopia)',
    'accessibility.english': 'English',
    'accessibility.spanish': 'Spanish',
    'accessibility.mandarin': 'Mandarin',
    'accessibility.french': 'French',
    'accessibility.german': 'German',
    'accessibility.tts.rate': 'Speech Rate',
    'accessibility.tts.volume': 'Volume',
    'accessibility.tts.voice': 'Voice',
    'accessibility.stt.language': 'Speech Recognition Language',
    'accessibility.keyboard-nav': 'Keyboard Navigation',
    'accessibility.reduced-motion': 'Reduced Motion',
    'accessibility.show-animations': 'Show Animations',
    'accessibility.aria-labels': 'ARIA Labels',
    'accessibility.test.tts': 'Hello! This is a test of the text-to-speech feature.',
    'accessibility.test.stt': 'Click the microphone and say something to test speech recognition.',
    'accessibility.listening': 'Listening...',
    'accessibility.speaking': 'Speaking...',
    'accessibility.error.tts': 'Text-to-speech error',
    'accessibility.error.stt': 'Speech recognition error',
    'accessibility.success.settings': 'Accessibility settings saved successfully!',
    'accessibility.success.reset': 'Settings reset to default!',
  },
  es: {
    'accessibility.title': 'Configuración de Accesibilidad',
    'accessibility.tts.enabled': 'Texto a Voz',
    'accessibility.stt.enabled': 'Voz a Texto',
    'accessibility.high-contrast': 'Alto Contraste',
    'accessibility.font-size': 'Tamaño de Fuente',
    'accessibility.colorblind-mode': 'Modo Daltónico',
    'accessibility.simplified-mode': 'Modo Simplificado',
    'accessibility.voice-navigation': 'Navegación por Voz',
    'accessibility.language': 'Idioma',
    'accessibility.screen-reader': 'Modo Lector de Pantalla',
    'accessibility.save': 'Guardar Configuración',
    'accessibility.reset': 'Restablecer Predeterminado',
    'accessibility.tts.test': 'Probar Texto a Voz',
    'accessibility.stt.test': 'Probar Voz a Texto',
    'accessibility.help': 'Ayuda de Accesibilidad',
    'accessibility.close': 'Cerrar',
    'accessibility.on': 'Activado',
    'accessibility.off': 'Desactivado',
    'accessibility.small': 'Pequeño',
    'accessibility.medium': 'Mediano',
    'accessibility.large': 'Grande',
    'accessibility.extra-large': 'Extra Grande',
    'accessibility.none': 'Ninguno',
    'accessibility.protanopia': 'Daltónico Rojo-Verde (Protanopía)',
    'accessibility.deuteranopia': 'Daltónico Rojo-Verde (Deuteranopía)',
    'accessibility.tritanopia': 'Daltónico Azul-Amarillo (Tritanopía)',
    'accessibility.english': 'Inglés',
    'accessibility.spanish': 'Español',
    'accessibility.mandarin': 'Mandarín',
    'accessibility.french': 'Francés',
    'accessibility.german': 'Alemán',
    'accessibility.tts.rate': 'Velocidad de Habla',
    'accessibility.tts.volume': 'Volumen',
    'accessibility.tts.voice': 'Voz',
    'accessibility.stt.language': 'Idioma de Reconocimiento de Voz',
    'accessibility.keyboard-nav': 'Navegación por Teclado',
    'accessibility.reduced-motion': 'Movimiento Reducido',
    'accessibility.show-animations': 'Mostrar Animaciones',
    'accessibility.aria-labels': 'Etiquetas ARIA',
    'accessibility.test.tts': '¡Hola! Esta es una prueba de la función de texto a voz.',
    'accessibility.test.stt': 'Haz clic en el micrófono y di algo para probar el reconocimiento de voz.',
    'accessibility.listening': 'Escuchando...',
    'accessibility.speaking': 'Hablando...',
    'accessibility.error.tts': 'Error de texto a voz',
    'accessibility.error.stt': 'Error de reconocimiento de voz',
    'accessibility.success.settings': '¡Configuración de accesibilidad guardada exitosamente!',
    'accessibility.success.reset': '¡Configuración restablecida al predeterminado!',
  },
  zh: {
    'accessibility.title': '无障碍设置',
    'accessibility.tts.enabled': '文字转语音',
    'accessibility.stt.enabled': '语音转文字',
    'accessibility.high-contrast': '高对比度',
    'accessibility.font-size': '字体大小',
    'accessibility.colorblind-mode': '色盲模式',
    'accessibility.simplified-mode': '简化模式',
    'accessibility.voice-navigation': '语音导航',
    'accessibility.language': '语言',
    'accessibility.screen-reader': '屏幕阅读器模式',
    'accessibility.save': '保存设置',
    'accessibility.reset': '重置为默认',
    'accessibility.tts.test': '测试文字转语音功能',
    'accessibility.stt.test': '点击麦克风并说话以测试语音识别',
    'accessibility.help': '无障碍帮助',
    'accessibility.close': '关闭',
    'accessibility.on': '开启',
    'accessibility.off': '关闭',
    'accessibility.small': '小',
    'accessibility.medium': '中',
    'accessibility.large': '大',
    'accessibility.extra-large': '特大',
    'accessibility.none': '无',
    'accessibility.protanopia': '红绿色盲（红色盲）',
    'accessibility.deuteranopia': '红绿色盲（绿色盲）',
    'accessibility.tritanopia': '蓝黄色盲',
    'accessibility.english': '英语',
    'accessibility.spanish': '西班牙语',
    'accessibility.mandarin': '中文',
    'accessibility.french': '法语',
    'accessibility.german': '德语',
    'accessibility.tts.rate': '语速',
    'accessibility.tts.volume': '音量',
    'accessibility.tts.voice': '语音',
    'accessibility.stt.language': '语音识别语言',
    'accessibility.keyboard-nav': '键盘导航',
    'accessibility.reduced-motion': '减少动画',
    'accessibility.show-animations': '显示动画',
    'accessibility.aria-labels': 'ARIA标签',
    'accessibility.test.tts': '你好！这是文字转语音功能的测试。',
    'accessibility.test.stt': '点击麦克风并说话以测试语音识别。',
    'accessibility.listening': '正在听...',
    'accessibility.speaking': '正在说...',
    'accessibility.error.tts': '文字转语音错误',
    'accessibility.error.stt': '语音识别错误',
    'accessibility.success.settings': '无障碍设置保存成功！',
    'accessibility.success.reset': '设置已重置为默认！',
  },
};

export function useAccessibility() {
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
    ariaLabels: true,
    reducedMotion: false,
    showAnimations: true,
    showControls: false,
  });

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = settings.sttLanguage;
      setRecognition(recognitionInstance);
    }
  }, [settings.sttLanguage]);

  // Load saved preferences on mount
  useEffect(() => {
    const savedAccessibilityMode = localStorage.getItem("accessibility-mode") === "true";
    const savedFontSize = parseInt(localStorage.getItem("font-size") || "16");
    const savedLanguage = localStorage.getItem("accessibility-language") as 'en' | 'es' | 'zh' || 'en';
    
    setSettings(prev => ({
      ...prev,
      highContrast: savedAccessibilityMode,
      fontSize: (savedFontSize === 14 ? 'small' : savedFontSize === 16 ? 'medium' : savedFontSize === 18 ? 'large' : 'extra-large') as 'small' | 'medium' | 'large' | 'extra-large',
      language: savedLanguage,
    }));
    
    // Apply saved settings
    if (savedAccessibilityMode) {
      document.body.classList.add("accessibility-mode");
    }
    document.body.style.fontSize = `${savedFontSize}px`;
  }, []);

  const speak = (text: string, options?: { rate?: number; volume?: number }) => {
    if (settings.ttsEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = options?.rate || settings.ttsRate;
      utterance.volume = options?.volume || settings.ttsVolume;
      utterance.lang = settings.language === 'zh' ? 'zh-CN' : settings.language;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const startListening = (onResult: (text: string) => void, onError?: (error: string) => void) => {
    if (!recognition || !settings.sttEnabled) {
      onError?.('Speech recognition not available');
      return;
    }

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      onError?.(event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
      setIsListening(false);
    }
  };

  const updateSetting = (key: keyof AccessibilitySettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    // Apply visual settings
    if (key === 'highContrast') {
      document.body.classList.toggle('high-contrast', value);
    }
    if (key === 'fontSize') {
      document.body.className = document.body.className.replace(/font-size-\w+/, '');
      document.body.classList.add(`font-size-${value}`);
    }
    if (key === 'colorblindMode') {
      document.body.className = document.body.className.replace(/colorblind-\w+/, '');
      if (value !== 'none') {
        document.body.classList.add(`colorblind-${value}`);
      }
    }
    if (key === 'simplifiedMode') {
      document.body.classList.toggle('simplified-mode', value);
    }
    if (key === 'reducedMotion') {
      document.body.classList.toggle('reduced-motion', value);
    }
  };

  const getAccessibleClassName = (baseClass: string) => {
    let className = baseClass;
    
    if (settings.highContrast) {
      className += ' high-contrast';
    }
    
    if (settings.simplifiedMode) {
      className += ' simplified-mode';
    }
    
    if (settings.reducedMotion) {
      className += ' reduced-motion';
    }
    
    if (settings.fontSize === 'large') {
      className += ' text-lg';
    } else if (settings.fontSize === 'small') {
      className += ' text-sm';
    } else if (settings.fontSize === 'extra-large') {
      className += ' text-xl';
    }
    
    return className;
  };

  const getAccessibleColor = (baseColor: string) => {
    if (settings.colorblindMode === 'none') return baseColor;
    
    // Colorblind-friendly color mappings
    const colorMappings = {
      red: {
        protanopia: '#8B4513', // Brown
        deuteranopia: '#8B4513', // Brown
        tritanopia: '#FF6B6B', // Light red
      },
      green: {
        protanopia: '#228B22', // Forest green
        deuteranopia: '#228B22', // Forest green
        tritanopia: '#32CD32', // Lime green
      },
      blue: {
        protanopia: '#4169E1', // Royal blue
        deuteranopia: '#4169E1', // Royal blue
        tritanopia: '#87CEEB', // Sky blue
      },
    };
    
    const mapping = colorMappings[baseColor as keyof typeof colorMappings];
    return mapping?.[settings.colorblindMode as keyof typeof mapping] || baseColor;
  };

  const t = (key: string, params?: Record<string, string>) => {
    const translation = (translations as any)[settings.language]?.[key] || (translations as any).en[key] || key;
    
    if (params) {
      return Object.entries(params).reduce(
        (str, [param, value]) => str.replace(`{${param}}`, value),
        translation
      );
    }
    
    return translation;
  };

  const announceToScreenReader = (message: string) => {
    if (settings.screenReaderMode) {
      speak(message);
    }
  };

  const toggleAccessibilityControls = () => {
    setSettings(prev => ({ ...prev, showControls: !prev.showControls }));
  };

  const toggleHighContrast = () => {
    const newMode = !settings.highContrast;
    updateSetting('highContrast', newMode);
    
    localStorage.setItem("accessibility-mode", newMode.toString());
    announceChange(
      newMode 
        ? "High contrast mode enabled" 
        : "High contrast mode disabled"
    );
  };

  const increaseFontSize = () => {
    if (settings.fontSize === 'medium') {
      updateSetting('fontSize', 'large');
      announceChange("Font size increased to large");
    } else if (settings.fontSize === 'large') {
      updateSetting('fontSize', 'extra-large');
      announceChange("Font size increased to extra large");
    }
  };

  const decreaseFontSize = () => {
    if (settings.fontSize === 'medium') {
      updateSetting('fontSize', 'small');
      announceChange("Font size decreased to small");
    } else if (settings.fontSize === 'large') {
      updateSetting('fontSize', 'medium');
      announceChange("Font size decreased to medium");
    } else if (settings.fontSize === 'extra-large') {
      updateSetting('fontSize', 'large');
      announceChange("Font size decreased to large");
    }
  };

  const resetAccessibility = () => {
    setSettings(prev => ({
      ...prev,
      highContrast: false,
      fontSize: 'medium',
      colorblindMode: 'none',
      simplifiedMode: false,
      reducedMotion: false,
    }));
    document.body.classList.remove("accessibility-mode", "high-contrast", "simplified-mode", "reduced-motion");
    document.body.className = document.body.className.replace(/colorblind-\w+/, '');
    document.body.style.fontSize = "16px";
    localStorage.removeItem("accessibility-mode");
    localStorage.removeItem("font-size");
    localStorage.removeItem("accessibility-language");
    announceChange("Accessibility settings reset to default");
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

      // Alt + S for speech-to-text
      if (event.altKey && event.key === "s") {
        event.preventDefault();
        if (settings.sttEnabled) {
          startListening(
            (text) => {
              console.log('Speech recognized:', text);
              announceChange(`Recognized: ${text}`);
            },
            (error) => {
              console.error('Speech recognition error:', error);
              announceChange(`Speech recognition error: ${error}`);
            }
          );
        }
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [settings.fontSize, settings.sttEnabled]);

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

  return {
    settings,
    speak,
    stopSpeaking,
    isSpeaking,
    startListening,
    stopListening,
    isListening,
    updateSetting,
    getAccessibleClassName,
    getAccessibleColor,
    t,
    announceToScreenReader,
    showControls: settings.showControls,
    toggleAccessibilityControls,
    toggleHighContrast,
    increaseFontSize,
    decreaseFontSize,
    resetAccessibility,
    announceChange,
    isAccessibilityMode: settings.highContrast,
    fontSize: settings.fontSize === 'small' ? 14 : settings.fontSize === 'large' ? 18 : settings.fontSize === 'extra-large' ? 20 : 16,
  };
}
