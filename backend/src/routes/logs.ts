import { Router, Request, Response } from 'express';
import type { GetLatestLogs } from '../application/use-cases/GetLatestLogs';
import type { ListLogFiles } from '../application/use-cases/ListLogFiles';
import type { ReadLogFile } from '../application/use-cases/ReadLogFile';

export function createLogsRouter(
  getLatestLogs: GetLatestLogs,
  listLogFiles: ListLogFiles,
  readLogFile: ReadLogFile,
): Router {
  const router = Router();

  router.get('/latest', (req: Request, res: Response) => {
    const since = Number(req.query.since) || 0;
    res.json(getLatestLogs.execute(since));
  });

  router.get('/files', (_req: Request, res: Response) => {
    res.json(listLogFiles.execute());
  });

  router.get('/file/:name', (req: Request, res: Response) => {
    const result = readLogFile.execute(req.params.name);
    if (!result) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.json(result);
  });

  return router;
}
