import React from 'react';

type Size = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

interface ContainerProps {
  children: React.ReactNode;
  size?: Size;
  className?: string;
  centered?: boolean;
}

const sizeStyles: Record<Size, React.CSSProperties> = {
  sm: { maxWidth: 'var(--container-sm)' },
  md: { maxWidth: 'var(--container-md)' },
  lg: { maxWidth: 'var(--container-lg)' },
  xl: { maxWidth: 'var(--container-xl)' },
  '2xl': { maxWidth: 'var(--container-2xl)' },
  full: { maxWidth: '100%' },
};

export default function Container({ children, size = 'xl', className = '', centered = true }: ContainerProps) {
  const style: React.CSSProperties = {
    ...sizeStyles[size],
    margin: centered ? '0 auto' : '0',
    padding: '0 var(--space-6)',
    width: '100%',
  };

  return <div className={className} style={style}>{children}</div>;
}
