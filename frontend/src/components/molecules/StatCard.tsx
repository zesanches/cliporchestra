import { Card } from '../atoms/Card';
import { StatValue } from '../atoms/StatValue';

interface StatCardProps {
  title: string;
  value: number | string;
  color: string;
}

export function StatCard({ title, value, color }: StatCardProps) {
  return (
    <Card>
      <Card.Header>{title}</Card.Header>
      <StatValue value={value} color={color} />
    </Card>
  );
}
