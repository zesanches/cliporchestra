import { AgentType } from '../../domain/value-objects/AgentType';
import type { AgentRunner } from '../ports/AgentRunner';

export class RunAgent {
  constructor(private readonly runner: AgentRunner) {}

  execute(type: string, niche?: string): string {
    const agentType = AgentType.create(type, niche);
    this.runner.run(agentType);
    return `Agent ${agentType.label} iniciado`;
  }
}
