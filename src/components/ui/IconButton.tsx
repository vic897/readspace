import React from 'react';
import { LucideIcon } from 'lucide-react';

type Variant = 'primary' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  variant?: Variant;
  size?: Size;
  tooltip?: string;
  ariaLabel?: string;
}

const variantStyles: Record<Variant, React.CSSProperties> = {
  primary: {
    background: 'var(--accent-walnut)',
    color: 'var(--bg-ivory)',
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
    width: '32px',
    height: '32px',
    padding: '6px',
  },
  md: {
    width: '40px',
    height: '40px',
    padding: '8px',
  },
  lg: {
    width: '48px',
    height: '48px',
    padding: '10px',
  },
};

const iconSizes: Record<Size, number> = {
  sm: 14,
  md: 18,
  lg: 22,
};

const hoverStyles: Record<Variant, React.CSSProperties> = {
  primary: {
    background: 'var(--accent-espresso)',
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

export default function IconButton({
  icon: Icon,
  variant = 'ghost',
  size = 'md',
  tooltip,
  ariaLabel,
  className = '',
  style,
  disabled,
  ...props
}: IconButtonProps) {
  const baseStyle: React.CSSProperties = {
    borderRadius: 'var(--radius-lg)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all var(--transition-fast)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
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
      aria-label={ariaLabel || tooltip}
      title={tooltip}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      {...props}
    >
      <Icon size={iconSizes[size]} />
    </button>
  );
}
