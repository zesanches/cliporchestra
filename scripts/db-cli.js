#!/usr/bin/env node
'use strict';

/**
 * ClipOrchestra — db-cli.js
 * Drop-in replacement para o binário `sqlite3`.
 *
 * Modos:
 *   node db-cli.js <db-path> "<sql>"      → SQL como argumento
 *   node db-cli.js <db-path> < file.sql   → SQL pelo stdin (arquivo)
 *   node db-cli.js <db-path> <<EOF...EOF  → SQL pelo stdin (heredoc)
 *
 * Comportamento:
 *   - SELECT / WITH  → imprime cada linha (coluna única) ou colunas separadas por |
 *   - SELECT last_insert_rowid() → imprime o rowid do último INSERT da sessão
 *   - INSERT / UPDATE / DELETE / CREATE → executa silenciosamente
 */

const path = require('path');

// Localiza better-sqlite3 (pode estar na raiz em workspaces ou no backend)
let Database;
const candidates = [
  path.resolve(__dirname, '../node_modules/better-sqlite3'),
  path.resolve(__dirname, '../backend/node_modules/better-sqlite3'),
];
for (const p of candidates) {
  try { Database = require(p); break; } catch { /* tenta próximo */ }
}
if (!Database) {
  console.error('[db-cli] better-sqlite3 não encontrado. Rode npm install na raiz.');
  process.exit(1);
}

const dbPath = process.argv[2];
if (!dbPath) {
  console.error('Uso: node db-cli.js <db-path> [sql]');
  process.exit(1);
}

// ── Executor ───────────────────────────────────────────────────────────────────
function runSQL(sql) {
  const db = new Database(dbPath);

  const stmts = sql.split(';').map(s => s.trim()).filter(Boolean);
  let lastInsertRowid = null;

  for (const stmt of stmts) {
    if (/^\s*(select|with)/i.test(stmt)) {
      if (/last_insert_rowid\s*\(\s*\)/i.test(stmt)) {
        // Retorna o id do INSERT anterior na mesma sessão
        process.stdout.write(String(lastInsertRowid ?? '') + '\n');
      } else {
        const rows = db.prepare(stmt).all();
        for (const row of rows) {
          const vals = Object.values(row);
          process.stdout.write(
            (vals.length === 1 ? String(vals[0] ?? '') : vals.map(v => v ?? '').join('|'))
            + '\n'
          );
        }
      }
    } else {
      const info = db.prepare(stmt).run();
      if (/^\s*insert/i.test(stmt)) {
        lastInsertRowid = info.lastInsertRowid;
      }
    }
  }

  db.close();
}

// ── Entrada: argumento ou stdin ────────────────────────────────────────────────
const inlineSQL = process.argv.slice(3).join(' ');

if (inlineSQL.trim()) {
  runSQL(inlineSQL);
} else {
  // Lê do stdin (heredoc ou redirecionamento de arquivo)
  let buf = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => { buf += chunk; });
  process.stdin.on('end', () => { runSQL(buf); });
}
