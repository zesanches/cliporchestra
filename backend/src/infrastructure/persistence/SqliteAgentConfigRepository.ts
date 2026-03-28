import type { AgentConfig } from '../../domain/entities/AgentConfig';
import type { AgentConfigRepository } from '../../application/ports/AgentConfigRepository';
import type { DatabaseConnection } from './DatabaseConnection';

export class SqliteAgentConfigRepository implements AgentConfigRepository {
  constructor(private readonly db: DatabaseConnection) {}

  findAll(): AgentConfig[] {
    const conn = this.db.open(true);
    try {
      return conn.prepare('SELECT * FROM agent_config').all() as AgentConfig[];
    } finally {
      conn.close();
    }
  }
}
