export interface VideoStats {
  total: number;
  class_a: number;
  class_b: number;
  class_c: number;
  pending: number;
}

export interface AgentConfig {
  id: number;
  agent_name: string;
  enabled: number;
  niche: string | null;
  last_run: string | null;
  config_json: string | null;
}

export interface Task {
  id: number;
  type: string;
  status: string;
  agent: string | null;
  created_at: string;
}

export interface AgentLog {
  id: number;
  agent: string;
  action: string;
  details: string | null;
  status: string;
  created_at: string;
}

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
  cut_status: string;
}

export interface StatusResponse {
  agents: AgentConfig[];
  recentTasks: Task[];
  videoStats: VideoStats;
  recentLogs: AgentLog[];
}
