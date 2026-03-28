-- ============================================
-- ClipOrchestra - Schema Inicial
-- ============================================

CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    agent TEXT,
    input_data TEXT,
    output_data TEXT,
    retries INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT UNIQUE NOT NULL,
    platform TEXT NOT NULL,
    title TEXT,
    channel TEXT,
    views INTEGER,
    likes INTEGER,
    duration_seconds INTEGER,
    niche TEXT,
    score REAL,
    classification TEXT,
    scout_agent TEXT,
    found_at TEXT DEFAULT (datetime('now')),
    exported_at TEXT,
    cut_status TEXT DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS agent_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agent TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    status TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS agent_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agent_name TEXT UNIQUE NOT NULL,
    enabled INTEGER DEFAULT 1,
    niche TEXT,
    last_run TEXT,
    config_json TEXT
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_type ON tasks(type);
CREATE INDEX IF NOT EXISTS idx_videos_niche ON videos(niche);
CREATE INDEX IF NOT EXISTS idx_videos_classification ON videos(classification);
CREATE INDEX IF NOT EXISTS idx_videos_url ON videos(url);
CREATE INDEX IF NOT EXISTS idx_logs_agent ON agent_logs(agent);
CREATE INDEX IF NOT EXISTS idx_logs_created ON agent_logs(created_at);
