import React from 'react';
import { LucideIcon } from 'lucide-react';

type Variant = 'default' | 'error' | 'success';
type Size = 'sm' | 'md' | 'lg';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  variant?: Variant;
  size?: Size;
}

const variantStyles: Record<Variant, React.CSSProperties> = {
  default: {
    borderColor: 'var(--border)',
  },
  error: {
    borderColor: 'var(--error)',
  },
  success: {
    borderColor: 'var(--success)',
  },
};

const sizeStyles: Record<Size, React.CSSProperties> = {
  sm: {
    padding: '8px 12px',
    fontSize: 'var(--font-xs)',
  },
  md: {
    padding: '12px 16px',
    fontSize: 'var(--font-sm)',
  },
  lg: {
    padding: '14px 18px',
    fontSize: 'var(--font-base)',
  },
};

const focusStyles: Record<Variant, React.CSSProperties> = {
  default: {
    borderColor: 'var(--accent-walnut)',
    boxShadow: '0 0 0 3px rgba(74, 55, 40, 0.1)',
  },
  error: {
    borderColor: 'var(--error)',
    boxShadow: '0 0 0 3px rgba(184, 92, 92, 0.1)',
  },
  success: {
    borderColor: 'var(--success)',
    boxShadow: '0 0 0 3px rgba(107, 142, 94, 0.1)',
  },
};

export default function Input({
  label,
  error,
  icon: Icon,
  iconPosition = 'left',
  variant = 'default',
  size = 'md',
  className = '',
  style,
  disabled,
  ...props
}: InputProps) {
  const [focused, setFocused] = React.useState(false);
  const currentVariant = error ? 'error' : variant;

  const baseStyle: React.CSSProperties = {
    background: 'var(--bg-input)',
    border: '1px solid',
    borderRadius: 'var(--radius-lg)',
    color: 'var(--text-primary)',
    fontFamily: 'inherit',
    width: '100%',
    outline: 'none',
    transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
    opacity: disabled ? 0.5 : 1,
    paddingLeft: Icon && iconPosition === 'left' ? '42px' : undefined,
    paddingRight: Icon && iconPosition === 'right' ? '42px' : undefined,
    ...variantStyles[currentVariant],
    ...sizeStyles[size],
    ...(focused ? focusStyles[currentVariant] : {}),
    ...style,
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    props.onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    props.onBlur?.(e);
  };

  return (
    <div className={className} style={{ width: '100%' }}>
      {label && (
        <label
          style={{
            display: 'block',
            marginBottom: 'var(--space-2)',
            fontSize: 'var(--font-sm)',
            fontWeight: 'var(--font-medium)',
            color: error ? 'var(--error)' : 'var(--text-secondary)',
          }}
        >
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        {Icon && iconPosition === 'left' && (
          <Icon
            size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16}
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          />
        )}
        <input
          style={baseStyle}
          disabled={disabled}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        {Icon && iconPosition === 'right' && (
          <Icon
            size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16}
            style={{
              position: 'absolute',
              right: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
      {error && (
        <p
          style={{
            marginTop: 'var(--space-2)',
            fontSize: 'var(--font-xs)',
            color: 'var(--error)',
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
