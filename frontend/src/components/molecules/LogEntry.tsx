import type { AgentLog } from '../../types';

interface LogEntryProps {
  log: AgentLog;
}

export function LogEntry({ log }: LogEntryProps) {
  return (
    <div style={{ padding: '6px 10px', borderBottom: '1px solid var(--bg)', display: 'flex', gap: 10 }}>
      <span style={{ color: 'var(--muted)', minWidth: 140 }}>
        {new Date(log.created_at).toLocaleString()}
      </span>
      <span style={{ color: 'var(--cyan)', minWidth: 120 }}>{log.agent}</span>
      <span style={{ color: 'var(--yellow)', minWidth: 100 }}>{log.action}</span>
      <span style={{ color: log.status === 'success' ? 'var(--green)' : 'var(--red)' }}>
        {log.details ?? ''}
      </span>
    </div>
  );
}
