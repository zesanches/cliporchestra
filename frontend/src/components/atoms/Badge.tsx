type BadgeVariant = 'success' | 'warning' | 'danger' | 'info';

const variantStyles: Record<BadgeVariant, { bg: string; color: string }> = {
  success: { bg: 'var(--green-bg)', color: 'var(--green)' },
  warning: { bg: 'var(--surface-disabled)', color: 'var(--yellow)' },
  danger: { bg: 'var(--red-bg)', color: 'var(--red)' },
  info: { bg: 'var(--cyan-bg)', color: 'var(--cyan)' },
};

interface BadgeProps {
  variant: BadgeVariant;
  children: string;
}

export function Badge({ variant, children }: BadgeProps) {
  const style = variantStyles[variant];
  return (
    <span style={{
      padding: '4px 12px',
      borderRadius: 'var(--radius-pill)',
      fontSize: 'var(--text-sm)',
      fontWeight: 'bold',
      background: style.bg,
      color: style.color,
    }}>
      {children}
    </span>
  );
}
