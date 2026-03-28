import type { AgentType } from '../../domain/value-objects/AgentType';

export interface AgentRunner {
  run(agentType: AgentType): void;
}
