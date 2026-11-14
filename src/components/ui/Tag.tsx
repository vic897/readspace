import React from 'react';

interface TagProps {
  label: string;
  onClick?: () => void;
  variant?: 'default' | 'active';
  className?: string;
}

export default function Tag({
  label,
  onClick,
  variant = 'default',
  className = '',
}: TagProps) {
  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '8px 16px',
    borderRadius: 'var(--radius-full)',
    fontSize: '14px',
    fontWeight: 'var(--font-medium)',
    cursor: onClick ? 'pointer' : 'default',
    transition: 'all var(--transition-fast)',
    border: '1px solid var(--border)',
    background: 'var(--bg-ivory)',
    color: 'var(--text-secondary)',
  };

  const activeStyle: React.CSSProperties = {
    background: 'var(--accent-walnut)',
    borderColor: 'var(--accent-walnut)',
    color: 'var(--bg-ivory)',
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick && variant === 'default') {
      e.currentTarget.style.borderColor = 'var(--accent-bronze)';
      e.currentTarget.style.color = 'var(--text-primary)';
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick && variant === 'default') {
      e.currentTarget.style.borderColor = 'var(--border)';
      e.currentTarget.style.color = 'var(--text-secondary)';
    }
  };

  const style = variant === 'active' ? { ...baseStyle, ...activeStyle } : baseStyle;

  return (
    <button
      className={className}
      style={style}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      type="button"
    >
      {label}
    </button>
  );
}
