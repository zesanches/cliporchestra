import type { WebSocketServer } from 'ws';
import type { AgentLogRepository } from '../application/ports/AgentLogRepository';

const c = { reset: '\x1b[0m', dim: '\x1b[2m', cyan: '\x1b[36m' };
const ts = () => `${c.dim}${new Date().toISOString()}${c.reset}`;
const tag = `${c.cyan}[ws]${c.reset}`;

export class LogBroadcaster {
  private lastLogId = 0;
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly wss: WebSocketServer,
    private readonly logRepo: AgentLogRepository,
  ) {}

  start(intervalMs = 5000): void {
    this.wss.on('connection', (ws, req) => {
      const ip = req.socket.remoteAddress ?? '?';
      console.log(`${ts()} ${tag} client connected  ip=${ip}  total=${this.wss.clients.size}`);
      ws.on('close', () => {
        console.log(`${ts()} ${tag} client disconnected  remaining=${this.wss.clients.size}`);
      });
    });

    this.intervalId = setInterval(() => this.poll(), intervalMs);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private poll(): void {
    try {
      const newLogs = this.logRepo.findSince(this.lastLogId);

      if (newLogs.length > 0) {
        this.lastLogId = newLogs[newLogs.length - 1].id;
        const message = JSON.stringify({ type: 'logs', data: newLogs });
        let sent = 0;
        this.wss.clients.forEach(client => {
          if (client.readyState === client.OPEN) {
            client.send(message);
            sent++;
          }
        });
        console.log(`${ts()} ${tag} broadcast ${newLogs.length} log(s) → ${sent} client(s)`);
      }
    } catch {
      // DB may be locked, ignore
    }
  }
}
