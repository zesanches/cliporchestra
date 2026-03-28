import type { AgentConfig } from '../../domain/entities/AgentConfig';

export interface AgentConfigRepository {
  findAll(): AgentConfig[];
}
