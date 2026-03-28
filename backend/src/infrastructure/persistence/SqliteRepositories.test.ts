import { describe, it, expect, beforeEach } from 'vitest';
import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import path from 'path';
import { SqliteVideoRepository } from './SqliteVideoRepository';
import { SqliteTaskRepository } from './SqliteTaskRepository';
import { SqliteAgentConfigRepository } from './SqliteAgentConfigRepository';
import { SqliteAgentLogRepository } from './SqliteAgentLogRepository';
import type { DatabaseConnection } from './DatabaseConnection';

const SCHEMA_SQL = readFileSync(
  path.resolve(__dirname, '../../../../db/migrations/001_initial.sql'),
  'utf-8'
);

function createInMemoryDb(): DatabaseConnection {
  const db = new Database(':memory:');
  db.exec(SCHEMA_SQL);

  // Return a mock DatabaseConnection that always returns this same db
  return {
    open: () => {
      // Return a wrapper that intercepts close() to keep the connection alive
      const proxy = new Proxy(db, {
        get(target, prop) {
          if (prop === 'close') return () => {}; // no-op close
          return (target as any)[prop];
        },
      });
      return proxy as Database.Database;
    },
  } as DatabaseConnection;
}

describe('SqliteVideoRepository', () => {
  let dbConn: DatabaseConnection;
  let rawDb: Database.Database;
  let repo: SqliteVideoRepository;

  beforeEach(() => {
    rawDb = new Database(':memory:');
    rawDb.exec(SCHEMA_SQL);
    dbConn = {
      open: () => {
        const proxy = new Proxy(rawDb, {
          get(target, prop) {
            if (prop === 'close') return () => {};
            return (target as any)[prop];
          },
        });
        return proxy as Database.Database;
      },
    } as DatabaseConnection;
    repo = new SqliteVideoRepository(dbConn);
  });

  it('returns empty array when no videos', () => {
    expect(repo.findByFilters({})).toEqual([]);
  });

  it('finds videos ordered by score DESC', () => {
    rawDb.prepare("INSERT INTO videos (url, platform, score, classification) VALUES (?, ?, ?, ?)").run('http://a', 'youtube', 50, 'B');
    rawDb.prepare("INSERT INTO videos (url, platform, score, classification) VALUES (?, ?, ?, ?)").run('http://b', 'youtube', 80, 'A');

    const videos = repo.findByFilters({});
    expect(videos).toHaveLength(2);
    expect(videos[0].score).toBe(80);
    expect(videos[1].score).toBe(50);
  });

  it('filters by niche', () => {
    rawDb.prepare("INSERT INTO videos (url, platform, niche, score) VALUES (?, ?, ?, ?)").run('http://a', 'youtube', 'finance', 50);
    rawDb.prepare("INSERT INTO videos (url, platform, niche, score) VALUES (?, ?, ?, ?)").run('http://b', 'youtube', 'podcast', 80);

    const videos = repo.findByFilters({ niche: 'finance' });
    expect(videos).toHaveLength(1);
    expect(videos[0].niche).toBe('finance');
  });

  it('filters by classification', () => {
    rawDb.prepare("INSERT INTO videos (url, platform, classification, score) VALUES (?, ?, ?, ?)").run('http://a', 'youtube', 'A', 80);
    rawDb.prepare("INSERT INTO videos (url, platform, classification, score) VALUES (?, ?, ?, ?)").run('http://b', 'youtube', 'C', 10);

    const videos = repo.findByFilters({ classification: 'A' });
    expect(videos).toHaveLength(1);
    expect(videos[0].classification).toBe('A');
  });

  it('respects limit', () => {
    for (let i = 0; i < 5; i++) {
      rawDb.prepare("INSERT INTO videos (url, platform, score) VALUES (?, ?, ?)").run(`http://${i}`, 'youtube', i * 10);
    }
    const videos = repo.findByFilters({ limit: 2 });
    expect(videos).toHaveLength(2);
  });

  it('returns stats', () => {
    rawDb.prepare("INSERT INTO videos (url, platform, classification) VALUES (?, ?, ?)").run('http://a', 'youtube', 'A');
    rawDb.prepare("INSERT INTO videos (url, platform, classification) VALUES (?, ?, ?)").run('http://b', 'youtube', 'B');
    rawDb.prepare("INSERT INTO videos (url, platform, classification) VALUES (?, ?, ?)").run('http://c', 'youtube', 'C');
    rawDb.prepare("INSERT INTO videos (url, platform) VALUES (?, ?)").run('http://d', 'youtube');

    const stats = repo.getStats();
    expect(stats.total).toBe(4);
    expect(stats.class_a).toBe(1);
    expect(stats.class_b).toBe(1);
    expect(stats.class_c).toBe(1);
    expect(stats.pending).toBe(1);
  });
});

describe('SqliteTaskRepository', () => {
  let rawDb: Database.Database;
  let repo: SqliteTaskRepository;

  beforeEach(() => {
    rawDb = new Database(':memory:');
    rawDb.exec(SCHEMA_SQL);
    const dbConn = {
      open: () => {
        const proxy = new Proxy(rawDb, {
          get(target, prop) {
            if (prop === 'close') return () => {};
            return (target as any)[prop];
          },
        });
        return proxy as Database.Database;
      },
    } as DatabaseConnection;
    repo = new SqliteTaskRepository(dbConn);
  });

  it('returns empty array when no tasks', () => {
    expect(repo.findRecent()).toEqual([]);
  });

  it('returns recent tasks ordered by id DESC', () => {
    rawDb.prepare("INSERT INTO tasks (type, status) VALUES (?, ?)").run('scout', 'done');
    rawDb.prepare("INSERT INTO tasks (type, status) VALUES (?, ?)").run('validate', 'pending');

    const tasks = repo.findRecent();
    expect(tasks).toHaveLength(2);
    expect(tasks[0].type).toBe('validate');
    expect(tasks[1].type).toBe('scout');
  });

  it('respects limit', () => {
    for (let i = 0; i < 30; i++) {
      rawDb.prepare("INSERT INTO tasks (type, status) VALUES (?, ?)").run('scout', 'done');
    }
    const tasks = repo.findRecent(5);
    expect(tasks).toHaveLength(5);
  });
});

describe('SqliteAgentConfigRepository', () => {
  let rawDb: Database.Database;
  let repo: SqliteAgentConfigRepository;

  beforeEach(() => {
    rawDb = new Database(':memory:');
    rawDb.exec(SCHEMA_SQL);
    const dbConn = {
      open: () => {
        const proxy = new Proxy(rawDb, {
          get(target, prop) {
            if (prop === 'close') return () => {};
            return (target as any)[prop];
          },
        });
        return proxy as Database.Database;
      },
    } as DatabaseConnection;
    repo = new SqliteAgentConfigRepository(dbConn);
  });

  it('returns empty array when no configs', () => {
    expect(repo.findAll()).toEqual([]);
  });

  it('returns all agent configs', () => {
    rawDb.prepare("INSERT INTO agent_config (agent_name, enabled) VALUES (?, ?)").run('scout-finance', 1);
    rawDb.prepare("INSERT INTO agent_config (agent_name, enabled) VALUES (?, ?)").run('validator', 0);

    const configs = repo.findAll();
    expect(configs).toHaveLength(2);
    expect(configs[0].agent_name).toBe('scout-finance');
    expect(configs[1].enabled).toBe(0);
  });
});

describe('SqliteAgentLogRepository', () => {
  let rawDb: Database.Database;
  let repo: SqliteAgentLogRepository;

  beforeEach(() => {
    rawDb = new Database(':memory:');
    rawDb.exec(SCHEMA_SQL);
    const dbConn = {
      open: () => {
        const proxy = new Proxy(rawDb, {
          get(target, prop) {
            if (prop === 'close') return () => {};
            return (target as any)[prop];
          },
        });
        return proxy as Database.Database;
      },
    } as DatabaseConnection;
    repo = new SqliteAgentLogRepository(dbConn);
  });

  it('returns empty array when no logs', () => {
    expect(repo.findRecent()).toEqual([]);
  });

  it('returns recent logs ordered by id DESC', () => {
    rawDb.prepare("INSERT INTO agent_logs (agent, action, status) VALUES (?, ?, ?)").run('scout', 'search', 'success');
    rawDb.prepare("INSERT INTO agent_logs (agent, action, status) VALUES (?, ?, ?)").run('validator', 'validate', 'success');

    const logs = repo.findRecent();
    expect(logs).toHaveLength(2);
    expect(logs[0].agent).toBe('validator');
  });

  it('finds logs since given id', () => {
    rawDb.prepare("INSERT INTO agent_logs (agent, action, status) VALUES (?, ?, ?)").run('scout', 'a', 'success');
    rawDb.prepare("INSERT INTO agent_logs (agent, action, status) VALUES (?, ?, ?)").run('scout', 'b', 'success');
    rawDb.prepare("INSERT INTO agent_logs (agent, action, status) VALUES (?, ?, ?)").run('scout', 'c', 'success');

    const logs = repo.findSince(1);
    expect(logs).toHaveLength(2);
    expect(logs[0].action).toBe('b');
    expect(logs[1].action).toBe('c');
  });
});
