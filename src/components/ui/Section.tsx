import React from 'react';

type Spacing = 'tight' | 'normal' | 'loose';

interface SectionProps {
  children: React.ReactNode;
  spacing?: Spacing;
  className?: string;
  background?: 'parchment' | 'ivory' | 'cream' | 'transparent';
}

const spacingStyles: Record<Spacing, React.CSSProperties> = {
  tight: { padding: 'var(--spacing-tight) 0' },
  normal: { padding: 'var(--spacing-element) 0' },
  loose: { padding: 'var(--spacing-section) 0' },
};

const backgroundStyles: Record<string, React.CSSProperties> = {
  parchment: { backgroundColor: 'var(--bg-parchment)' },
  ivory: { backgroundColor: 'var(--bg-ivory)' },
  cream: { backgroundColor: 'var(--bg-cream)' },
  transparent: { backgroundColor: 'transparent' },
};

export default function Section({ children, spacing = 'normal', className = '', background = 'transparent' }: SectionProps) {
  const style: React.CSSProperties = {
    ...spacingStyles[spacing],
    ...backgroundStyles[background],
  };

  return <section className={className} style={style}>{children}</section>;
}
