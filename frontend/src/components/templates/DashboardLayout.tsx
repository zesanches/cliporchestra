import type { ReactNode } from 'react';
import { StatusDot } from '../atoms/StatusDot';

type WsStatus = 'connected' | 'connecting' | 'disconnected';

interface DashboardLayoutProps {
  wsStatus: WsStatus;
  lastUpdate: string;
  children: ReactNode;
}

export function DashboardLayout({ wsStatus, lastUpdate, children }: DashboardLayoutProps) {
  return (
    <div>
      <div style={{ textAlign: 'center', padding: '20px 0', borderBottom: '1px solid var(--border)', marginBottom: 20 }}>
        <h1 style={{ fontSize: 'var(--text-xl)', color: 'var(--cyan)' }}>ClipOrchestra</h1>
        <div style={{ color: 'var(--muted)', marginTop: 5 }}>Agent Orchestration Dashboard</div>
      </div>

      <div style={{ textAlign: 'right', color: 'var(--muted)', fontSize: 'var(--text-sm)', marginBottom: 10 }}>
        <span style={{ marginRight: 16 }}>Atualizado: {lastUpdate}</span>
        <StatusDot status={wsStatus} />
      </div>

      {children}
    </div>
  );
}
