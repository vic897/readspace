import React from 'react';

interface GridProps {
  children: React.ReactNode;
  cols?: number | { sm?: number; md?: number; lg?: number; xl?: number };
  gap?: number;
  className?: string;
}

export default function Grid({ children, cols = 1, gap = 20, className = '' }: GridProps) {
  const getGridTemplateColumns = () => {
    if (typeof cols === 'number') {
      return `repeat(${cols}, minmax(0, 1fr))`;
    }
    
    // Default to 1 column for mobile
    let mobileCols = cols.sm || 1;
    return `repeat(${mobileCols}, minmax(0, 1fr))`;
  };

  const getResponsiveStyles = () => {
    if (typeof cols === 'number') {
      return '';
    }
    
    let styles = '';
    if (cols.md) {
      styles += `@media (min-width: 768px) { grid-template-columns: repeat(${cols.md}, minmax(0, 1fr)); }`;
    }
    if (cols.lg) {
      styles += `@media (min-width: 1024px) { grid-template-columns: repeat(${cols.lg}, minmax(0, 1fr)); }`;
    }
    if (cols.xl) {
      styles += `@media (min-width: 1280px) { grid-template-columns: repeat(${cols.xl}, minmax(0, 1fr)); }`;
    }
    
    return styles;
  };

  const style: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: getGridTemplateColumns(),
    gap: `${gap}px`,
  };

  return (
    <>
      <div className={className} style={style}>{children}</div>
      <style>{getResponsiveStyles()}</style>
    </>
  );
}
