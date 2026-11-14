import React from 'react';
import Image from 'next/image';
import { BookOpen } from 'lucide-react';

type Size = 'sm' | 'md' | 'lg' | 'xl';

interface BookCoverProps {
  imageUrl?: string;
  title: string;
  author?: string;
  size?: Size;
  onClick?: () => void;
  className?: string;
}

const sizeStyles: Record<Size, React.CSSProperties> = {
  sm: {
    width: '120px',
    height: '180px',
  },
  md: {
    width: '160px',
    height: '240px',
  },
  lg: {
    width: '200px',
    height: '300px',
  },
  xl: {
    width: '280px',
    height: '420px',
  },
};

export default function BookCover({
  imageUrl,
  title,
  author,
  size = 'md',
  onClick,
  className = '',
}: BookCoverProps) {
  const baseStyle: React.CSSProperties = {
    ...sizeStyles[size],
    position: 'relative',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    cursor: onClick ? 'pointer' : 'default',
    transition: 'transform var(--transition-normal), box-shadow var(--transition-normal)',
    background: 'var(--bg-input)',
    boxShadow: 'var(--shadow-subtle)',
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (onClick) {
      e.currentTarget.style.transform = 'translateY(-4px) rotateX(2deg)';
      e.currentTarget.style.boxShadow = 'var(--shadow-strong)';
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'translateY(0) rotateX(0deg)';
    e.currentTarget.style.boxShadow = 'var(--shadow-subtle)';
  };

  return (
    <div
      className={className}
      style={baseStyle}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={title}
          fill
          style={{ objectFit: 'cover' }}
          unoptimized
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--gradient-accent)',
            gap: 8,
            padding: 16,
          }}
        >
          <BookOpen size={32} color="var(--bg-ivory)" />
          <span
            style={{
              color: 'var(--bg-ivory)',
              fontSize: '12px',
              fontWeight: 600,
              textAlign: 'center',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            {title.substring(0, 1)}
          </span>
        </div>
      )}
    </div>
  );
}
