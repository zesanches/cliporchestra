import type { StatusResponse, Video } from './types';

export async function fetchStatus(): Promise<StatusResponse> {
  const res = await fetch('/api/status');
  if (!res.ok) throw new Error('Failed to fetch status');
  return res.json();
}

export async function fetchVideos(limit = 20): Promise<Video[]> {
  const res = await fetch(`/api/videos?limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch videos');
  return res.json();
}

export async function runAgent(type: string, niche?: string): Promise<{ ok: boolean; message?: string; error?: string }> {
  const res = await fetch('/api/agents/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, niche }),
  });
  return res.json();
}
