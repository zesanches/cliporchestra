import { Router, Request, Response } from 'express';
import type { GetDashboardStatus } from '../application/use-cases/GetDashboardStatus';

export function createStatusRouter(getDashboardStatus: GetDashboardStatus): Router {
  const router = Router();

  router.get('/', (_req: Request, res: Response) => {
    res.json(getDashboardStatus.execute());
  });

  return router;
}
