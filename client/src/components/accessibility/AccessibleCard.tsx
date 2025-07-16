import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAccessibility } from './AccessibilityProvider';

interface AccessibleCardProps {
  children: React.ReactNode;
  title?: string;
  speakOnFocus?: boolean;
  speakTitle?: string;
  ariaLabel?: string;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
}

export default function AccessibleCard({
  children,
  title,
  speakOnFocus = false,
  speakTitle,
  ariaLabel,
  className,
  headerClassName,
  contentClassName,
}: AccessibleCardProps) {
  const { settings, speak, getAccessibleClassName, announceToScreenReader } = useAccessibility();

  const handleFocus = () => {
    if (speakOnFocus && speakTitle) {
      speak(speakTitle);
    }
    if (settings.screenReaderMode && ariaLabel) {
      announceToScreenReader(ariaLabel);
    }
  };

  const accessibleClass = getAccessibleClassName(className || '');
  const accessibleHeaderClass = getAccessibleClassName(headerClassName || '');
  const accessibleContentClass = getAccessibleClassName(contentClassName || '');

  return (
    <Card
      className={accessibleClass}
      aria-label={ariaLabel}
      onFocus={handleFocus}
      tabIndex={speakOnFocus ? 0 : undefined}
    >
      {title && (
        <CardHeader className={accessibleHeaderClass}>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={accessibleContentClass}>
        {children}
      </CardContent>
    </Card>
  );
} 