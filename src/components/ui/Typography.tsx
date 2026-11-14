import React from 'react';

type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body' | 'body-lg' | 'body-sm' | 'caption' | 'quote' | 'label';

interface TypographyProps {
  variant?: Variant;
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
  style?: React.CSSProperties;
}

const variantStyles: Record<Variant, React.CSSProperties> = {
  display: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'var(--font-6xl)',
    fontWeight: 700,
    lineHeight: 'var(--leading-tight)',
    letterSpacing: '-0.02em',
    color: 'var(--text-primary)',
  },
  h1: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'var(--font-5xl)',
    fontWeight: 700,
    lineHeight: 'var(--leading-tight)',
    letterSpacing: '-0.01em',
    color: 'var(--text-primary)',
  },
  h2: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'var(--font-4xl)',
    fontWeight: 700,
    lineHeight: 'var(--leading-tight)',
    letterSpacing: '-0.01em',
    color: 'var(--text-primary)',
  },
  h3: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'var(--font-3xl)',
    fontWeight: 600,
    lineHeight: 'var(--leading-tight)',
    color: 'var(--text-primary)',
  },
  h4: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'var(--font-2xl)',
    fontWeight: 600,
    lineHeight: 'var(--leading-tight)',
    color: 'var(--text-primary)',
  },
  h5: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'var(--font-xl)',
    fontWeight: 600,
    lineHeight: 'var(--leading-normal)',
    color: 'var(--text-primary)',
  },
  h6: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'var(--font-lg)',
    fontWeight: 600,
    lineHeight: 'var(--leading-normal)',
    color: 'var(--text-primary)',
  },
  body: {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: 'var(--font-base)',
    fontWeight: 400,
    lineHeight: 'var(--leading-normal)',
    color: 'var(--text-primary)',
  },
  'body-lg': {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: 'var(--font-lg)',
    fontWeight: 400,
    lineHeight: 'var(--leading-relaxed)',
    color: 'var(--text-primary)',
  },
  'body-sm': {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: 'var(--font-sm)',
    fontWeight: 400,
    lineHeight: 'var(--leading-normal)',
    color: 'var(--text-primary)',
  },
  caption: {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: 'var(--font-xs)',
    fontWeight: 500,
    lineHeight: 'var(--leading-normal)',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  quote: {
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: 'var(--font-2xl)',
    fontWeight: 400,
    lineHeight: 'var(--leading-relaxed)',
    color: 'var(--text-primary)',
    fontStyle: 'italic',
  },
  label: {
    fontFamily: "'Inter', system-ui, sans-serif",
    fontSize: 'var(--font-sm)',
    fontWeight: 500,
    lineHeight: 'var(--leading-normal)',
    color: 'var(--text-secondary)',
  },
};

const defaultElement: Record<Variant, React.ElementType> = {
  display: 'h1',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  body: 'p',
  'body-lg': 'p',
  'body-sm': 'p',
  caption: 'span',
  quote: 'blockquote',
  label: 'label',
};

export default function Typography({ variant = 'body', children, className = '', as }: TypographyProps) {
  const Component = as || defaultElement[variant];
  const style = variantStyles[variant];

  return (
    <Component className={className} style={style}>
      {children}
    </Component>
  );
}
