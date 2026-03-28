import { Card } from '../atoms/Card';
import { TaskRow } from '../molecules/TaskRow';
import type { Task } from '../../types';

interface TaskListProps {
  tasks: Task[];
}

export function TaskList({ tasks }: TaskListProps) {
  return (
    <Card>
      <Card.Header>Tasks Recentes</Card.Header>
      {tasks.slice(0, 10).map(t => <TaskRow key={t.id} task={t} />)}
    </Card>
  );
}
