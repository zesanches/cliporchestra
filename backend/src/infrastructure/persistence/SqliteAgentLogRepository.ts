import type { AgentLog } from '../../domain/entities/AgentLog';
import type { AgentLogRepository } from '../../application/ports/AgentLogRepository';
import type { DatabaseConnection } from './DatabaseConnection';

export class SqliteAgentLogRepository implements AgentLogRepository {
  constructor(private readonly db: DatabaseConnection) {}

  findRecent(limit = 50): AgentLog[] {
    const conn = this.db.open(true);
    try {
      return conn.prepare(
        'SELECT * FROM agent_logs ORDER BY id DESC LIMIT ?'
      ).all(limit) as AgentLog[];
    } finally {
      conn.close();
    }
  }

  findSince(id: number): AgentLog[] {
    const conn = this.db.open(true);
    try {
      return conn.prepare(
        'SELECT * FROM agent_logs WHERE id > ? ORDER BY id ASC'
      ).all(id) as AgentLog[];
    } finally {
      conn.close();
    }
  }
}
