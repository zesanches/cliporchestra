export interface Video {
  id: number;
  url: string;
  platform: string;
  title: string | null;
  channel: string | null;
  views: number | null;
  likes: number | null;
  duration_seconds: number | null;
  niche: string | null;
  score: number | null;
  classification: string | null;
  scout_agent: string | null;
  found_at: string;
  exported_at: string | null;
  cut_status: string;
}
