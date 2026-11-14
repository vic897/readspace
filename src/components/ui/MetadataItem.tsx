import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetadataItemProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  className?: string;
}

export default function MetadataItem({
  label,
  value,
  icon: Icon,
  className = '',
}: MetadataItemProps) {
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '13px',
        color: 'var(--text-secondary)',
      }}
    >
      {Icon && <Icon size={14} style={{ color: 'var(--text-muted)' }} />}
      <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>{label}:</span>
      <span>{value}</span>
    </div>
  );
}
