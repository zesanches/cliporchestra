import type { Task } from '../../domain/entities/Task';
import type { TaskRepository } from '../../application/ports/TaskRepository';
import type { DatabaseConnection } from './DatabaseConnection';

export class SqliteTaskRepository implements TaskRepository {
  constructor(private readonly db: DatabaseConnection) {}

  findRecent(limit = 20): Task[] {
    const conn = this.db.open(true);
    try {
      return conn.prepare(
        'SELECT * FROM tasks ORDER BY id DESC LIMIT ?'
      ).all(limit) as Task[];
    } finally {
      conn.close();
    }
  }
}
