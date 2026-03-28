import { describe, it, expect } from 'vitest';
import { TaskStatus } from './TaskStatus';

describe('TaskStatus', () => {
  it('creates pending status', () => {
    expect(TaskStatus.PENDING.value).toBe('pending');
  });

  it('creates running status', () => {
    expect(TaskStatus.RUNNING.value).toBe('running');
  });

  it('creates done status', () => {
    expect(TaskStatus.DONE.value).toBe('done');
  });

  it('creates failed status', () => {
    expect(TaskStatus.FAILED.value).toBe('failed');
  });

  it('creates from valid string', () => {
    expect(TaskStatus.from('pending').value).toBe('pending');
    expect(TaskStatus.from('running').value).toBe('running');
    expect(TaskStatus.from('done').value).toBe('done');
    expect(TaskStatus.from('failed').value).toBe('failed');
  });

  it('throws for invalid status', () => {
    expect(() => TaskStatus.from('invalid')).toThrow();
  });
});
