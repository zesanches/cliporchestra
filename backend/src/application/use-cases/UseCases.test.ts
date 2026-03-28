import { describe, it, expect, vi } from 'vitest';
import { GetDashboardStatus } from './GetDashboardStatus';
import { ListVideos } from './ListVideos';
import { RunAgent } from './RunAgent';
import { InvalidAgentTypeError } from '../../domain/errors/DomainErrors';

describe('GetDashboardStatus', () => {
  it('aggregates data from all repositories', () => {
    const mockAgentConfigs = { findAll: vi.fn().mockReturnValue([{ agent_name: 'scout' }]) };
    const mockTasks = { findRecent: vi.fn().mockReturnValue([{ type: 'scout' }]) };
    const mockVideos = {
      findByFilters: vi.fn(),
      getStats: vi.fn().mockReturnValue({ total: 10, class_a: 3, class_b: 5, class_c: 1, pending: 1 }),
    };
    const mockLogs = {
      findRecent: vi.fn().mockReturnValue([{ agent: 'scout' }]),
      findSince: vi.fn(),
    };

    const useCase = new GetDashboardStatus(mockAgentConfigs, mockTasks, mockVideos, mockLogs);
    const result = useCase.execute();

    expect(result.agents).toEqual([{ agent_name: 'scout' }]);
    expect(result.recentTasks).toEqual([{ type: 'scout' }]);
    expect(result.videoStats.total).toBe(10);
    expect(result.recentLogs).toEqual([{ agent: 'scout' }]);
    expect(mockTasks.findRecent).toHaveBeenCalledWith(20);
    expect(mockLogs.findRecent).toHaveBeenCalledWith(50);
  });
});

describe('ListVideos', () => {
  it('delegates to repository with filters', () => {
    const mockRepo = {
      findByFilters: vi.fn().mockReturnValue([{ url: 'http://test' }]),
      getStats: vi.fn(),
    };
    const useCase = new ListVideos(mockRepo);
    const result = useCase.execute({ niche: 'finance', limit: 10 });

    expect(result).toEqual([{ url: 'http://test' }]);
    expect(mockRepo.findByFilters).toHaveBeenCalledWith({ niche: 'finance', limit: 10 });
  });
});

describe('RunAgent', () => {
  it('runs agent and returns message', () => {
    const mockRunner = { run: vi.fn() };
    const useCase = new RunAgent(mockRunner);
    const message = useCase.execute('scout', 'finance');

    expect(message).toBe('Agent scout:finance iniciado');
    expect(mockRunner.run).toHaveBeenCalled();
  });

  it('throws for invalid agent type', () => {
    const mockRunner = { run: vi.fn() };
    const useCase = new RunAgent(mockRunner);

    expect(() => useCase.execute('invalid')).toThrow(InvalidAgentTypeError);
    expect(mockRunner.run).not.toHaveBeenCalled();
  });
});
