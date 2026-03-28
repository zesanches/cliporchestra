type WsStatus = 'connected' | 'connecting' | 'disconnected';

const statusConfig: Record<WsStatus, { emoji: string; label: string }> = {
  connected: { emoji: '\uD83D\uDFE2', label: 'Conectado' },
  connecting: { emoji: '\uD83D\uDFE1', label: 'Conectando' },
  disconnected: { emoji: '\uD83D\uDD34', label: 'Desconectado' },
};

interface StatusDotProps {
  status: WsStatus;
}

export function StatusDot({ status }: StatusDotProps) {
  const config = statusConfig[status];
  return <span>{config.emoji} {config.label}</span>;
}
