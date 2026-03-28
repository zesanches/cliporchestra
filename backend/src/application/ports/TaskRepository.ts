import type { Task } from '../../domain/entities/Task';

export interface TaskRepository {
  findRecent(limit?: number): Task[];
}
