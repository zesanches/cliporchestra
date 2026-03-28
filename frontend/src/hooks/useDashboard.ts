import { useEffect, useState, useCallback } from 'react';
import { fetchStatus, fetchVideos } from '../api';
import type { AgentLog, StatusResponse, Video } from '../types';
import { useWebSocket } from './useWebSocket';

type WsStatus = 'connected' | 'connecting' | 'disconnected';

interface DashboardState {
  status: StatusResponse | null;
  videos: Video[];
  logs: AgentLog[];
  wsStatus: WsStatus;
  lastUpdate: string;
}

export function useDashboard(): DashboardState {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [lastUpdate, setLastUpdate] = useState('');

  const { wsStatus, onMessage } = useWebSocket(`ws://${window.location.host}/ws`);

  const refresh = useCallback(async () => {
    try {
      const [s, v] = await Promise.all([fetchStatus(), fetchVideos()]);
      setStatus(s);
      setVideos(v);
      setLogs(s.recentLogs);
      setLastUpdate(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Refresh error:', err);
    }
  }, []);

  useEffect(() => {
    onMessage((newLogs) => {
      setLogs(prev => [...newLogs, ...prev].slice(0, 200));
      refresh();
    });
  }, [onMessage, refresh]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [refresh]);

  return { status, videos, logs, wsStatus, lastUpdate };
}
