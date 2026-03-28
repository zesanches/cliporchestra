import { InvalidTaskStatusError } from '../errors/DomainErrors';

const VALID_STATUSES = ['pending', 'running', 'done', 'failed'] as const;
type TaskStatusValue = (typeof VALID_STATUSES)[number];

export class TaskStatus {
  private constructor(public readonly value: TaskStatusValue) {}

  static readonly PENDING = new TaskStatus('pending');
  static readonly RUNNING = new TaskStatus('running');
  static readonly DONE = new TaskStatus('done');
  static readonly FAILED = new TaskStatus('failed');

  static from(status: string): TaskStatus {
    if (!VALID_STATUSES.includes(status as TaskStatusValue)) {
      throw new InvalidTaskStatusError(status);
    }
    return new TaskStatus(status as TaskStatusValue);
  }
}
