import React from 'react';

interface QuoteCardProps {
  quote: string;
  author: string;
  role?: string;
  className?: string;
}

export default function QuoteCard({
  quote,
  author,
  role,
  className = '',
}: QuoteCardProps) {
  return (
    <div
      className={className}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        padding: '32px',
        transition: 'all var(--transition-normal)',
        minHeight: '250px',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.borderColor = 'var(--border-strong)';
        e.currentTarget.style.boxShadow = 'var(--shadow-medium)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = 'var(--shadow-subtle)';
      }}
    >
      <div
        style={{
          fontSize: '48px',
          lineHeight: 1,
          color: 'var(--accent-gold)',
          marginBottom: '16px',
          fontFamily: 'serif',
        }}
      >
        "
      </div>
      <p
        style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '18px',
          fontStyle: 'italic',
          lineHeight: 1.6,
          color: 'var(--text-primary)',
          marginBottom: '24px',
        }}
      >
        {quote}
      </p>
      <div>
        <p
          style={{
            fontSize: '16px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '4px',
          }}
        >
          {author}
        </p>
        {role && (
          <p
            style={{
              fontSize: '14px',
              color: 'var(--text-muted)',
            }}
          >
            {role}
          </p>
        )}
      </div>
    </div>
  );
}
