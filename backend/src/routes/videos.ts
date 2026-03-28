import { Router, Request, Response } from 'express';
import type { ListVideos } from '../application/use-cases/ListVideos';

export function createVideosRouter(listVideos: ListVideos): Router {
  const router = Router();

  router.get('/', (req: Request, res: Response) => {
    const { niche, classification, limit = 50 } = req.query;
    const videos = listVideos.execute({
      niche: niche as string | undefined,
      classification: classification as string | undefined,
      limit: Number(limit),
    });
    res.json(videos);
  });

  return router;
}
