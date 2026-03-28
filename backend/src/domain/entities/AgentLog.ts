export interface AgentLog {
  id: number;
  agent: string;
  action: string;
  details: string | null;
  status: string;
  created_at: string;
}
