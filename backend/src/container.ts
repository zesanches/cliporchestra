import { DB_PATH, LOG_DIR, PROJECT_DIR } from './config';
import { DatabaseConnection } from './infrastructure/persistence/DatabaseConnection';
import { SqliteVideoRepository } from './infrastructure/persistence/SqliteVideoRepository';
import { SqliteTaskRepository } from './infrastructure/persistence/SqliteTaskRepository';
import { SqliteAgentConfigRepository } from './infrastructure/persistence/SqliteAgentConfigRepository';
import { SqliteAgentLogRepository } from './infrastructure/persistence/SqliteAgentLogRepository';
import { FsLogFileReader } from './infrastructure/filesystem/FsLogFileReader';
import { BashAgentRunner } from './infrastructure/process/BashAgentRunner';
import { GetDashboardStatus } from './application/use-cases/GetDashboardStatus';
import { ListVideos } from './application/use-cases/ListVideos';
import { GetLatestLogs } from './application/use-cases/GetLatestLogs';
import { ListLogFiles } from './application/use-cases/ListLogFiles';
import { ReadLogFile } from './application/use-cases/ReadLogFile';
import { RunAgent } from './application/use-cases/RunAgent';

export interface Container {
  getDashboardStatus: GetDashboardStatus;
  listVideos: ListVideos;
  getLatestLogs: GetLatestLogs;
  listLogFiles: ListLogFiles;
  readLogFile: ReadLogFile;
  runAgent: RunAgent;
  agentLogRepo: SqliteAgentLogRepository;
}

export function createContainer(): Container {
  const dbConn = new DatabaseConnection(DB_PATH);

  const videoRepo = new SqliteVideoRepository(dbConn);
  const taskRepo = new SqliteTaskRepository(dbConn);
  const agentConfigRepo = new SqliteAgentConfigRepository(dbConn);
  const agentLogRepo = new SqliteAgentLogRepository(dbConn);
  const logFileReader = new FsLogFileReader(LOG_DIR);
  const agentRunner = new BashAgentRunner(PROJECT_DIR);

  return {
    getDashboardStatus: new GetDashboardStatus(agentConfigRepo, taskRepo, videoRepo, agentLogRepo),
    listVideos: new ListVideos(videoRepo),
    getLatestLogs: new GetLatestLogs(agentLogRepo),
    listLogFiles: new ListLogFiles(logFileReader),
    readLogFile: new ReadLogFile(logFileReader),
    runAgent: new RunAgent(agentRunner),
    agentLogRepo,
  };
}
