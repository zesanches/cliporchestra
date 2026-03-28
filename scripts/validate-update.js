#!/usr/bin/env node
'use strict';

/**
 * Atualiza o banco de dados com os resultados da validação
 * e gera o relatório JSON classificado.
 */

const path = require('path');
const fs = require('fs');
const https = require('https');

const API_KEY = process.env.YOUTUBE_API_KEY;
const DB_PATH = process.env.DB_PATH || path.resolve(__dirname, '../data/cliporchestra.db');
const PROJECT_DIR = process.env.PROJECT_DIR || path.resolve(__dirname, '..');
const RESULTS_DIR = path.join(PROJECT_DIR, 'data', 'results');
const TIMESTAMP = process.argv[2] || new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

// Locate better-sqlite3
let Database;
const candidates = [
  path.resolve(__dirname, '../node_modules/better-sqlite3'),
  path.resolve(__dirname, '../backend/node_modules/better-sqlite3'),
];
for (const p of candidates) {
  try { Database = require(p); break; } catch { /* next */ }
}
if (!Database) {
  console.error('[validate] better-sqlite3 não encontrado.');
  process.exit(1);
}

function parseDuration(iso) {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return (parseInt(m[1] || 0) * 3600) + (parseInt(m[2] || 0) * 60) + parseInt(m[3] || 0);
}

function fetchAPI(videoIds) {
  return new Promise((resolve, reject) => {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails,snippet&id=${videoIds}&key=${API_KEY}`;
    https.get(url, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(e); }
      });
    }).on("error", reject);
  });
}

function extractVideoId(url) {
  const m = url.match(/[?&]v=([^&]+)/);
  return m ? m[1] : null;
}

async function main() {
  const db = new Database(DB_PATH);

  // 1. Fetch pending videos (limit 20)
  const pending = db.prepare("SELECT id, url, niche FROM videos WHERE classification IS NULL LIMIT 20").all();

  if (pending.length === 0) {
    console.log("✅ Nenhum vídeo pendente para validar.");
    db.close();
    return;
  }

  console.log(`📋 ${pending.length} vídeos pendentes encontrados.`);

  // Build map: videoId -> db row
  const idToRow = {};
  for (const row of pending) {
    const vid = extractVideoId(row.url);
    if (vid) {
      idToRow[vid] = row;
    } else {
      console.warn(`⚠️  Não foi possível extrair videoId de: ${row.url}`);
    }
  }

  const videoIds = Object.keys(idToRow).join(",");

  // 2. Fetch from YouTube API
  console.log("🔍 Consultando YouTube Data API...");
  const data = await fetchAPI(videoIds);

  if (data.error) {
    console.error("❌ API Error:", JSON.stringify(data.error));
    // Mark all as C with score 0
    const updateStmt = db.prepare("UPDATE videos SET score = 0, classification = 'C' WHERE id = ?");
    for (const row of pending) {
      updateStmt.run(row.id);
    }
    db.close();
    process.exit(1);
  }

  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const foundIds = new Set(data.items.map(i => i.id));

  const updateStmt = db.prepare(`
    UPDATE videos SET
      title = ?,
      channel = ?,
      views = ?,
      likes = ?,
      duration_seconds = ?,
      score = ?,
      classification = ?
    WHERE id = ?
  `);

  const results = [];
  let countA = 0, countB = 0, countC = 0;

  // Process found videos
  for (const item of data.items) {
    const vid = item.id;
    const row = idToRow[vid];
    if (!row) continue;

    const stats = item.statistics;
    const views = parseInt(stats.viewCount || "0");
    const likes = parseInt(stats.likeCount || "0");
    const comments = parseInt(stats.commentCount || "0");
    const duration = parseDuration(item.contentDetails.duration);
    const publishedAt = new Date(item.snippet.publishedAt);
    const title = item.snippet.title;
    const channel = item.snippet.channelTitle;

    const recencyBonus = publishedAt >= threeMonthsAgo ? 10 : 0;

    let score = 0;
    if (views > 0) {
      score = (
        (views / 1000000) * 40 +
        (likes / views * 100) * 30 +
        (comments / views * 1000) * 20 +
        recencyBonus
      );
    }
    score = Math.min(Math.round(score * 100) / 100, 100);

    let classification;
    if (score >= 70) { classification = "A"; countA++; }
    else if (score >= 40) { classification = "B"; countB++; }
    else { classification = "C"; countC++; }

    updateStmt.run(title, channel, views, likes, duration, score, classification, row.id);

    results.push({
      id: row.id,
      url: row.url,
      title,
      channel,
      views,
      likes,
      comments,
      duration_seconds: duration,
      published_at: publishedAt.toISOString(),
      niche: row.niche,
      score,
      classification,
      recency_bonus: recencyBonus
    });

    console.log(`  ${classification} [${score.toFixed(1).padStart(5)}] ${title.slice(0, 60)}...`);
  }

  // Mark not-found videos as C
  for (const [vid, row] of Object.entries(idToRow)) {
    if (!foundIds.has(vid)) {
      updateStmt.run(null, null, 0, 0, 0, 0, "C", row.id);
      countC++;
      results.push({
        id: row.id, url: row.url, title: "NOT FOUND", channel: "",
        views: 0, likes: 0, comments: 0, duration_seconds: 0,
        published_at: "", niche: row.niche, score: 0, classification: "C",
        recency_bonus: 0
      });
      console.log(`  C [  0.0] NOT FOUND: ${row.url}`);
    }
  }

  db.close();

  // Sort by score desc
  results.sort((a, b) => b.score - a.score);

  // 3. Generate report
  const classA = results.filter(r => r.classification === "A").map(r => ({
    url: r.url, title: r.title, channel: r.channel, score: r.score,
    views: r.views, likes: r.likes, niche: r.niche
  }));

  const classB = results.filter(r => r.classification === "B").map(r => ({
    url: r.url, title: r.title, channel: r.channel, score: r.score,
    views: r.views, likes: r.likes, niche: r.niche
  }));

  const report = {
    generated_at: now.toISOString(),
    summary: {
      total: results.length,
      class_a: countA,
      class_b: countB,
      class_c: countC
    },
    class_a: classA,
    class_b: classB
  };

  // Ensure results dir exists
  if (!fs.existsSync(RESULTS_DIR)) {
    fs.mkdirSync(RESULTS_DIR, { recursive: true });
  }

  const reportPath = path.join(RESULTS_DIR, `classified-${TIMESTAMP}.json`);
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  console.log(`\n✅ Validação concluída!`);
  console.log(`   📊 Total: ${results.length} | Classe A: ${countA} | Classe B: ${countB} | Classe C: ${countC}`);
  console.log(`   📄 Relatório: ${reportPath}`);
}

main().catch(err => {
  console.error("❌ Erro:", err);
  process.exit(1);
});
