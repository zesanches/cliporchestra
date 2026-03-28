import type { Video } from '../../domain/entities/Video';
import type { VideoRepository, VideoFilters, VideoStats } from '../../application/ports/VideoRepository';
import type { DatabaseConnection } from './DatabaseConnection';

export class SqliteVideoRepository implements VideoRepository {
  constructor(private readonly db: DatabaseConnection) {}

  findByFilters(filters: VideoFilters): Video[] {
    const conn = this.db.open(true);
    try {
      let query = 'SELECT * FROM videos WHERE 1=1';
      const params: unknown[] = [];

      if (filters.niche) {
        query += ' AND niche = ?';
        params.push(filters.niche);
      }
      if (filters.classification) {
        query += ' AND classification = ?';
        params.push(filters.classification);
      }

      query += ' ORDER BY score DESC LIMIT ?';
      params.push(filters.limit ?? 50);

      return conn.prepare(query).all(...params) as Video[];
    } finally {
      conn.close();
    }
  }

  getStats(): VideoStats {
    const conn = this.db.open(true);
    try {
      return conn.prepare(`
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN classification = 'A' THEN 1 ELSE 0 END) as class_a,
          SUM(CASE WHEN classification = 'B' THEN 1 ELSE 0 END) as class_b,
          SUM(CASE WHEN classification = 'C' THEN 1 ELSE 0 END) as class_c,
          SUM(CASE WHEN classification IS NULL THEN 1 ELSE 0 END) as pending
        FROM videos
      `).get() as VideoStats;
    } finally {
      conn.close();
    }
  }
}
