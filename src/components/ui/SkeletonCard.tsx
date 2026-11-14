import React from 'react';

type Size = 'sm' | 'md' | 'lg';

interface SkeletonCardProps {
  size?: Size;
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
};

export default function SkeletonCard({
  size = 'md',
  className = '',
}: SkeletonCardProps) {
  return (
    <div
      className={className}
      style={{
        ...sizeStyles[size],
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        background: 'var(--bg-input)',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(90deg, var(--bg-input) 25%, var(--bg-card) 50%, var(--bg-input) 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
        }}
      />
      <style>{`
        @keyframes shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }
      `}</style>
    </div>
  );
}
