export interface AgentConfig {
  id: number;
  agent_name: string;
  enabled: number;
  niche: string | null;
  last_run: string | null;
  config_json: string | null;
}
