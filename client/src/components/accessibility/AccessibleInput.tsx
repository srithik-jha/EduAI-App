import React, { useState, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAccessibility } from './AccessibilityProvider';
import { Mic, MicOff } from 'lucide-react';

interface AccessibleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onSpeechResult?: (text: string) => void;
  speakOnFocus?: boolean;
  speakLabel?: string;
  enableSpeechInput?: boolean;
  ariaLabel?: string;
}

export default function AccessibleInput({
  onSpeechResult,
  speakOnFocus = false,
  speakLabel,
  enableSpeechInput = true,
  ariaLabel,
  className,
  onChange,
  ...props
}: AccessibleInputProps) {
  const { settings, speak, startListening, stopListening, isListening, getAccessibleClassName } = useAccessibility();
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFocus = () => {
    if (speakOnFocus && speakLabel) {
      speak(speakLabel);
    }
  };

  const handleSpeechInput = () => {
    if (!enableSpeechInput || !settings.sttEnabled) return;

    if (isListening) {
      stopListening();
      return;
    }

    startListening(
      (text) => {
        setInputValue(text);
        if (onSpeechResult) {
          onSpeechResult(text);
        }
        if (inputRef.current) {
          inputRef.current.value = text;
        }
      },
      (error) => {
        console.error('Speech recognition error:', error);
      }
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    if (onChange) {
      onChange(e);
    }
  };

  const accessibleClass = getAccessibleClassName(className || '');

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        className={accessibleClass}
        aria-label={ariaLabel}
        onFocus={handleFocus}
        onChange={handleInputChange}
        value={inputValue}
        {...props}
      />
      {enableSpeechInput && settings.sttEnabled && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute right-2 top-1/2 transform -translate-y-1/2"
          onClick={handleSpeechInput}
          aria-label={isListening ? 'Stop speech input' : 'Start speech input'}
        >
          {isListening ? (
            <MicOff className="w-4 h-4 text-red-500" />
          ) : (
            <Mic className="w-4 h-4 text-blue-500" />
          )}
        </Button>
      )}
    </div>
  );
} 