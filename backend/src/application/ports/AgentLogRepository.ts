import type { AgentLog } from '../../domain/entities/AgentLog';

export interface AgentLogRepository {
  findRecent(limit?: number): AgentLog[];
  findSince(id: number): AgentLog[];
}
