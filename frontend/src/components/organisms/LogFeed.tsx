import { Card } from '../atoms/Card';
import { LogEntry } from '../molecules/LogEntry';
import type { AgentLog } from '../../types';

interface LogFeedProps {
  logs: AgentLog[];
}

export function LogFeed({ logs }: LogFeedProps) {
  return (
    <Card style={{ marginBottom: 20 }}>
      <Card.Header>Live Logs</Card.Header>
      <div style={{ maxHeight: 400, overflowY: 'auto', fontSize: 'var(--text-base)' }}>
        {logs.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>Aguardando logs...</p>
        ) : (
          logs.map(l => <LogEntry key={l.id} log={l} />)
        )}
      </div>
    </Card>
  );
}
