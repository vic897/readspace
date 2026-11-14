import React from 'react';
import { Users } from 'lucide-react';

interface CommunityCardProps {
  name: string;
  description: string;
  memberCount: number;
  coverImage?: string;
  onClick?: () => void;
  className?: string;
}

export default function CommunityCard({
  name,
  description,
  memberCount,
  coverImage,
  onClick,
  className = '',
}: CommunityCardProps) {
  const baseStyle: React.CSSProperties = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: '24px',
    cursor: onClick ? 'pointer' : 'default',
    transition: 'all var(--transition-normal)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    minHeight: '200px',
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (onClick) {
      e.currentTarget.style.transform = 'translateY(-2px)';
      e.currentTarget.style.borderColor = 'var(--border-strong)';
      e.currentTarget.style.boxShadow = 'var(--shadow-medium)';
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'translateY(0)';
    e.currentTarget.style.borderColor = 'var(--border)';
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
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--gradient-accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Users size={24} color="var(--bg-ivory)" />
      </div>
      <div>
        <h3
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: '18px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '8px',
            lineHeight: 1.3,
          }}
        >
          {name}
        </h3>
        <p
          style={{
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
            marginBottom: '12px',
          }}
        >
          {description}
        </p>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            color: 'var(--text-muted)',
          }}
        >
          <Users size={12} />
          {memberCount.toLocaleString()} members
        </div>
      </div>
    </div>
  );
}
