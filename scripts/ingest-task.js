#!/usr/bin/env node
'use strict';

/**
 * ClipOrchestra — ingest-task.js
 * Lê o output_data de uma task de scout e insere os vídeos na tabela videos.
 *
 * Uso:
 *   node scripts/ingest-task.js <db-path> <task-id> <niche>
 *
 * Exemplo:
 *   node scripts/ingest-task.js data/cliporchestra.db 19 finance
 */

const path = require('path');

let Database;
const candidates = [
  path.resolve(__dirname, '../node_modules/better-sqlite3'),
  path.resolve(__dirname, '../backend/node_modules/better-sqlite3'),
];
for (const p of candidates) {
  try { Database = require(p); break; } catch { /* tenta próximo */ }
}
if (!Database) {
  console.error('[ingest] better-sqlite3 não encontrado. Rode npm install na raiz.');
  process.exit(1);
}

const [,, dbPath, taskIdStr, niche] = process.argv;
if (!dbPath || !taskIdStr || !niche) {
  console.error('Uso: node ingest-task.js <db-path> <task-id> <niche>');
  process.exit(1);
}
const taskId = Number(taskIdStr);

// ── Helpers ───────────────────────────────────────────────────────────────────
function parseDuration(str) {
  if (!str) return null;
  const parts = String(str).split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return null;
}

function extractJson(raw) {
  // Tenta extrair um array JSON de uma string que pode ter texto ao redor
  if (!raw) return null;
  const match = raw.match(/\[[\s\S]*\]/);
  if (!match) return null;
  try { return JSON.parse(match[0]); } catch { return null; }
}

// ── Main ──────────────────────────────────────────────────────────────────────
const db = new Database(dbPath);

const task = db.prepare('SELECT output_data, status FROM tasks WHERE id = ?').get(taskId);
if (!task) {
  console.error(`[ingest] Task #${taskId} não encontrada.`);
  process.exit(1);
}

const videos = extractJson(task.output_data);
if (!videos || !Array.isArray(videos)) {
  console.error(`[ingest] Task #${taskId} não tem output_data válido.`);
  console.error('[ingest] output_data raw:', String(task.output_data || '').slice(0, 200));
  process.exit(1);
}

const insert = db.prepare(`
  INSERT OR IGNORE INTO videos
    (url, platform, title, channel, views, duration_seconds, niche, scout_agent, cut_status)
  VALUES
    (@url, 'youtube', @title, @channel, @views, @duration_seconds, @niche, @scout_agent, 'pending')
`);

const ingestMany = db.transaction((rows) => {
  let inserted = 0;
  let skipped  = 0;
  for (const v of rows) {
    const result = insert.run({
      url:              v.url,
      title:            v.title || null,
      channel:          v.channel || null,
      views:            v.views || null,
      duration_seconds: parseDuration(v.duration),
      niche,
      scout_agent:      `scout-${niche}`,
    });
    if (result.changes > 0) inserted++;
    else skipped++;
  }
  return { inserted, skipped };
});

const { inserted, skipped } = ingestMany(videos);

db.prepare(`
  UPDATE tasks SET status = 'done', updated_at = datetime('now') WHERE id = ?
`).run(taskId);

db.close();

console.log(`[ingest] Task #${taskId} (${niche}): ${inserted} vídeo(s) inserido(s), ${skipped} já existiam.`);
