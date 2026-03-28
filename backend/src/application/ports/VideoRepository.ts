import type { Video } from '../../domain/entities/Video';

export interface VideoFilters {
  niche?: string;
  classification?: string;
  limit?: number;
}

export interface VideoStats {
  total: number;
  class_a: number;
  class_b: number;
  class_c: number;
  pending: number;
}

export interface VideoRepository {
  findByFilters(filters: VideoFilters): Video[];
  getStats(): VideoStats;
}
