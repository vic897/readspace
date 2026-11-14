import React from 'react';

type Size = number | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface SpacerProps {
  size?: Size;
  direction?: 'vertical' | 'horizontal';
  className?: string;
}

const sizeMap: Record<string, number> = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
  '2xl': 64,
};

export default function Spacer({ size = 'md', direction = 'vertical', className = '' }: SpacerProps) {
  const pixels = typeof size === 'number' ? size : sizeMap[size] || 24;
  
  const style: React.CSSProperties = {
    [direction === 'vertical' ? 'height' : 'width']: `${pixels}px`,
    flexShrink: 0,
  };

  return <div className={className} style={style} />;
}
