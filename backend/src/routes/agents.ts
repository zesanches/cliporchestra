import { Router, Request, Response, NextFunction } from 'express';
import type { RunAgent } from '../application/use-cases/RunAgent';

export function createAgentsRouter(runAgent: RunAgent): Router {
  const router = Router();

  router.post('/run', (req: Request, res: Response, next: NextFunction) => {
    try {
      const { type, niche } = req.body as { type?: string; niche?: string };
      const message = runAgent.execute(type ?? '', niche);
      res.json({ ok: true, message });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
