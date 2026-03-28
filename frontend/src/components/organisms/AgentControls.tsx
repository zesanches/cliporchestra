import { useState } from 'react';
import { runAgent } from '../../api';
import { Card } from '../atoms/Card';
import { AgentButton } from '../molecules/AgentButton';

interface BtnState {
  loading: boolean;
  message: string;
  isError: boolean;
}

const initial: BtnState = { loading: false, message: '', isError: false };

const AGENTS = [
  { label: 'Scout Finance', type: 'scout', niche: 'finance' },
  { label: 'Scout Podcast', type: 'scout', niche: 'podcast' },
  { label: 'Validate', type: 'validate', niche: undefined },
  { label: 'Ciclo Completo', type: 'orchestrate', niche: undefined },
] as const;

export function AgentControls() {
  const [states, setStates] = useState<BtnState[]>(AGENTS.map(() => initial));

  async function handleRun(idx: number, type: string, niche?: string) {
    setStates(prev => prev.map((s, i) => i === idx ? { ...s, loading: true, message: '' } : s));
    try {
      const result = await runAgent(type, niche);
      const message = result.ok ? (result.message ?? 'Iniciado') : (result.error ?? 'Erro');
      const isError = !result.ok;
      setStates(prev => prev.map((s, i) => i === idx ? { loading: false, message, isError } : s));
      setTimeout(() => {
        setStates(prev => prev.map((s, i) => i === idx ? { ...s, message: '' } : s));
      }, 4000);
    } catch {
      setStates(prev => prev.map((s, i) => i === idx ? { loading: false, message: 'Falha na requisi\u00e7\u00e3o', isError: true } : s));
    }
  }

  return (
    <Card style={{ marginBottom: 20 }}>
      <Card.Header>Controles de Agentes</Card.Header>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        {AGENTS.map((agent, idx) => (
          <AgentButton
            key={idx}
            label={agent.label}
            loading={states[idx].loading}
            message={states[idx].message}
            isError={states[idx].isError}
            onClick={() => handleRun(idx, agent.type, agent.niche)}
          />
        ))}
      </div>
    </Card>
  );
}
