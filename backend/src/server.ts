import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { PORT } from './config';
import { createContainer } from './container';
import { createStatusRouter } from './routes/status';
import { createVideosRouter } from './routes/videos';
import { createLogsRouter } from './routes/logs';
import { createAgentsRouter } from './routes/agents';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import { LogBroadcaster } from './infrastructure/LogBroadcaster';

const c = { reset: '\x1b[0m', dim: '\x1b[2m', cyan: '\x1b[36m' };
const ts = () => `${c.dim}${new Date().toISOString()}${c.reset}`;

// ── Bootstrap ────────────────────────────────────────────────────────────────
const container = createContainer();

const app = express();
app.use(requestLogger);
app.use(cors());
app.use(express.json());

app.use('/api/status', createStatusRouter(container.getDashboardStatus));
app.use('/api/videos', createVideosRouter(container.listVideos));
app.use('/api/logs', createLogsRouter(container.getLatestLogs, container.listLogFiles, container.readLogFile));
app.use('/api/agents', createAgentsRouter(container.runAgent));

app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`${ts()} ${c.cyan}[backend]${c.reset} http://localhost:${PORT}`);
});

// ── WebSocket — broadcast agent_logs ──────────────────────────────────────────
const wss = new WebSocketServer({ server, path: '/ws' });
const broadcaster = new LogBroadcaster(wss, container.agentLogRepo);
broadcaster.start();
