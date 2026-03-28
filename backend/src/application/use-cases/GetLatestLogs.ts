import type { AgentLogRepository } from '../ports/AgentLogRepository';
import type { AgentLog } from '../../domain/entities/AgentLog';

export class GetLatestLogs {
  constructor(private readonly logs: AgentLogRepository) {}

  execute(sinceId: number): AgentLog[] {
    return this.logs.findRecent(100);
  }
}
