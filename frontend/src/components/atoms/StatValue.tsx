interface StatValueProps {
  value: number | string;
  color: string;
}

export function StatValue({ value, color }: StatValueProps) {
  return (
    <div style={{ fontSize: 'var(--text-stat)', fontWeight: 'bold', color }}>
      {value}
    </div>
  );
}
