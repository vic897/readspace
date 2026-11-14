import React from 'react';
import { LucideIcon } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  children?: React.ReactNode;
}

const variantStyles: Record<Variant, React.CSSProperties> = {
  primary: {
    background: 'var(--accent-walnut)',
    color: 'var(--bg-ivory)',
    border: 'none',
  },
  secondary: {
    background: 'var(--accent-gold)',
    color: 'var(--accent-espresso)',
    border: 'none',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)',
  },
  outline: {
    background: 'transparent',
    color: 'var(--accent-walnut)',
    border: '1px solid var(--accent-walnut)',
  },
};

const sizeStyles: Record<Size, React.CSSProperties> = {
  sm: {
    padding: '8px 16px',
    fontSize: 'var(--font-xs)',
  },
  md: {
    padding: '10px 20px',
    fontSize: 'var(--font-sm)',
  },
  lg: {
    padding: '12px 24px',
    fontSize: 'var(--font-base)',
  },
};

const hoverStyles: Record<Variant, React.CSSProperties> = {
  primary: {
    background: 'var(--accent-espresso)',
  },
  secondary: {
    background: 'var(--accent-bronze)',
  },
  ghost: {
    background: 'var(--bg-card)',
    borderColor: 'var(--border-strong)',
    color: 'var(--text-primary)',
  },
  outline: {
    background: 'var(--warning-bg)',
  },
};

export default function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  fullWidth = false,
  children,
  className = '',
  style,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyle: React.CSSProperties = {
    borderRadius: 'var(--radius-lg)',
    fontWeight: 'var(--font-semibold)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all var(--transition-fast)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-2)',
    width: fullWidth ? '100%' : 'auto',
    opacity: disabled ? 0.5 : 1,
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...style,
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      Object.assign(e.currentTarget.style, hoverStyles[variant]);
      e.currentTarget.style.transform = 'translateY(-1px)';
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    Object.assign(e.currentTarget.style, variantStyles[variant]);
    e.currentTarget.style.transform = 'translateY(0)';
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      e.currentTarget.style.transform = 'translateY(0)';
    }
  };

  return (
    <button
      className={className}
      style={baseStyle}
      disabled={disabled}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      {...props}
    >
      {Icon && iconPosition === 'left' && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} />}
      {children}
      {Icon && iconPosition === 'right' && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} />}
    </button>
  );
}
