import { Button } from '../atoms/Button';

interface AgentButtonProps {
  label: string;
  loading: boolean;
  message: string;
  isError: boolean;
  onClick: () => void;
}

export function AgentButton({ label, loading, message, isError, onClick }: AgentButtonProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Button onClick={onClick} loading={loading}>{label}</Button>
      {message && (
        <span style={{
          fontSize: 'var(--text-xs)',
          color: isError ? 'var(--red)' : 'var(--green)',
        }}>
          {message}
        </span>
      )}
    </div>
  );
}
