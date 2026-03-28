import { StatCard } from '../molecules/StatCard';
import type { VideoStats } from '../../types';

interface StatsBarProps {
  stats: VideoStats | null;
}

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 15, marginBottom: 20 }}>
      <StatCard title="Total V\u00eddeos" value={stats?.total ?? '-'} color="var(--cyan)" />
      <StatCard title="Classe A (Cortar)" value={stats?.class_a ?? '-'} color="var(--green)" />
      <StatCard title="Pendentes" value={stats?.pending ?? '-'} color="var(--yellow)" />
    </div>
  );
}
