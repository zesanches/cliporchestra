import type { VideoRepository, VideoFilters } from '../ports/VideoRepository';
import type { Video } from '../../domain/entities/Video';

export class ListVideos {
  constructor(private readonly videos: VideoRepository) {}

  execute(filters: VideoFilters): Video[] {
    return this.videos.findByFilters(filters);
  }
}
