import type { AgentConfigRepository } from '../ports/AgentConfigRepository';
import type { TaskRepository } from '../ports/TaskRepository';
import type { VideoRepository, VideoStats } from '../ports/VideoRepository';
import type { AgentLogRepository } from '../ports/AgentLogRepository';
import type { AgentConfig } from '../../domain/entities/AgentConfig';
import type { Task } from '../../domain/entities/Task';
import type { AgentLog } from '../../domain/entities/AgentLog';

export interface DashboardStatus {
  agents: AgentConfig[];
  recentTasks: Task[];
  videoStats: VideoStats;
  recentLogs: AgentLog[];
}

export class GetDashboardStatus {
  constructor(
    private readonly agentConfigs: AgentConfigRepository,
    private readonly tasks: TaskRepository,
    private readonly videos: VideoRepository,
    private readonly logs: AgentLogRepository,
  ) {}

  execute(): DashboardStatus {
    return {
      agents: this.agentConfigs.findAll(),
      recentTasks: this.tasks.findRecent(20),
      videoStats: this.videos.getStats(),
      recentLogs: this.logs.findRecent(50),
    };
  }
}
