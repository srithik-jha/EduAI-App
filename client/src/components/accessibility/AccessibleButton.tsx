import React from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { useAccessibility } from './AccessibilityProvider';

interface AccessibleButtonProps extends ButtonProps {
  children: React.ReactNode;
  ariaLabel?: string;
  speakOnHover?: boolean;
  speakOnFocus?: boolean;
  speakText?: string;
}

export default function AccessibleButton({
  children,
  ariaLabel,
  speakOnHover = false,
  speakOnFocus = false,
  speakText,
  className,
  ...props
}: AccessibleButtonProps) {
  const { settings, speak, getAccessibleClassName, announceToScreenReader } = useAccessibility();

  const handleMouseEnter = () => {
    if (speakOnHover && speakText) {
      speak(speakText);
    }
  };

  const handleFocus = () => {
    if (speakOnFocus && speakText) {
      speak(speakText);
    }
    if (settings.screenReaderMode && ariaLabel) {
      announceToScreenReader(ariaLabel);
    }
  };

  const accessibleClass = getAccessibleClassName(className || '');

  return (
    <Button
      className={accessibleClass}
      aria-label={ariaLabel}
      onMouseEnter={handleMouseEnter}
      onFocus={handleFocus}
      {...props}
    >
      {children}
    </Button>
  );
} 