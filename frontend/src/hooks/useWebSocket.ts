import { useEffect, useRef, useState, useCallback } from 'react';
import type { AgentLog } from '../types';

type WsStatus = 'connected' | 'connecting' | 'disconnected';

interface UseWebSocketResult {
  wsStatus: WsStatus;
  onMessage: (callback: (logs: AgentLog[]) => void) => void;
}

export function useWebSocket(url: string): UseWebSocketResult {
  const [wsStatus, setWsStatus] = useState<WsStatus>('connecting');
  const wsRef = useRef<WebSocket | null>(null);
  const callbackRef = useRef<((logs: AgentLog[]) => void) | null>(null);

  const onMessage = useCallback((callback: (logs: AgentLog[]) => void) => {
    callbackRef.current = callback;
  }, []);

  useEffect(() => {
    function connect() {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => setWsStatus('connected');

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data) as { type: string; data: AgentLog[] };
        if (msg.type === 'logs' && callbackRef.current) {
          callbackRef.current(msg.data);
        }
      };

      ws.onclose = () => {
        setWsStatus('disconnected');
        setTimeout(connect, 5000);
      };
    }

    connect();
    return () => { wsRef.current?.close(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  return { wsStatus, onMessage };
}
