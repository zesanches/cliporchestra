import type { Task } from '../../types';

const statusColor: Record<string, string> = {
  done: 'var(--green)',
  failed: 'var(--red)',
  pending: 'var(--yellow)',
  running: 'var(--cyan)',
};

interface TaskRowProps {
  task: Task;
}

export function TaskRow({ task }: TaskRowProps) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <span>{task.type}</span>
      <span style={{ color: statusColor[task.status] ?? 'var(--muted)' }}>
        {task.status}
      </span>
      <span style={{ color: 'var(--muted)', fontSize: 'var(--text-sm)' }}>
        {new Date(task.created_at).toLocaleString()}
      </span>
    </div>
  );
}
