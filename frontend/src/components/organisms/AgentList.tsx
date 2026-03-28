import { Card } from '../atoms/Card';
import { AgentRow } from '../molecules/AgentRow';
import type { AgentConfig } from '../../types';

interface AgentListProps {
  agents: AgentConfig[];
}

export function AgentList({ agents }: AgentListProps) {
  return (
    <Card>
      <Card.Header>Agentes</Card.Header>
      {agents.map(a => <AgentRow key={a.id} agent={a} />)}
    </Card>
  );
}
