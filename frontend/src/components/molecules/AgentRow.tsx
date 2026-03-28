import { Badge } from '../atoms/Badge';
import type { AgentConfig } from '../../types';

interface AgentRowProps {
  agent: AgentConfig;
}

export function AgentRow({ agent }: AgentRowProps) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontWeight: 'bold' }}>{agent.agent_name}</span>
      <span style={{ color: 'var(--muted)', fontSize: 'var(--text-base)' }}>
        {agent.last_run ? new Date(agent.last_run).toLocaleString() : 'Nunca'}
      </span>
      <Badge variant={agent.enabled ? 'success' : 'danger'}>
        {agent.enabled ? '\u25CF ATIVO' : '\u25CB INATIVO'}
      </Badge>
    </div>
  );
}
