import { useDashboard } from './hooks/useDashboard';
import { DashboardLayout } from './components/templates/DashboardLayout';
import { StatsBar } from './components/organisms/StatsBar';
import { AgentControls } from './components/organisms/AgentControls';
import { AgentList } from './components/organisms/AgentList';
import { TaskList } from './components/organisms/TaskList';
import { LogFeed } from './components/organisms/LogFeed';
import { VideoTable } from './components/organisms/VideoTable';

export default function App() {
  const { status, videos, logs, wsStatus, lastUpdate } = useDashboard();

  return (
    <DashboardLayout wsStatus={wsStatus} lastUpdate={lastUpdate}>
      <StatsBar stats={status?.videoStats ?? null} />
      <AgentControls />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <AgentList agents={status?.agents ?? []} />
        <TaskList tasks={status?.recentTasks ?? []} />
      </div>
      <LogFeed logs={logs} />
      <VideoTable videos={videos} />
    </DashboardLayout>
  );
}
