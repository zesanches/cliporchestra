import type { CSSProperties } from 'react';

interface ButtonProps {
  children: string;
  onClick: () => void;
  loading?: boolean;
  style?: CSSProperties;
}

export function Button({ children, onClick, loading = false, style }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{
        padding: '8px 16px',
        background: loading ? 'var(--surface-disabled)' : 'var(--cyan-bg)',
        color: loading ? 'var(--muted)' : 'var(--cyan)',
        border: '1px solid var(--cyan)',
        borderRadius: 'var(--radius-sm)',
        cursor: loading ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        fontSize: 'var(--text-base)',
        fontWeight: 'bold',
        ...style,
      }}
    >
      {loading ? '...' : children}
    </button>
  );
}
