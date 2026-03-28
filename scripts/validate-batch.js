const fs = require("fs");
const https = require("https");

const API_KEY = process.env.YOUTUBE_API_KEY;
const DB_CLI = process.argv[2];
const DB_PATH = process.argv[3];

const dbMap = {
  "ZRcfHk3unR8": 1, "tniPAtlMlZc": 2, "v9Va136MHtg": 3, "MabD5R8kRak": 4,
  "vJabNEwZIuc": 5, "-bqeNE1DOzA": 6, "gH0iNMgFC7Q": 7, "JP__utZQLb8": 8,
  "SrQTOhafE4A": 9, "XlibDPyMnak": 10, "iYJFgcIsbCM": 11, "9Gf3yK7a3PI": 12,
  "Hehob95BUO0": 13, "ouvbeb2wSGA": 14, "Kce9qu150tw": 15, "IZ3lySZCbms": 31,
  "PHH-BMCuES0": 32, "C67qPfI8_hg": 33, "96KWmZCefso": 34, "bHh-t34vJGQ": 35
};

const VIDEO_IDS = Object.keys(dbMap).join(",");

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
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on("error", reject);
  });
}

async function main() {
  const data = await fetchAPI(VIDEO_IDS);

  if (data.error) {
    console.error("API Error:", JSON.stringify(data.error));
    process.exit(1);
  }

  const now = new Date();
  const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const foundIds = new Set(data.items.map(i => i.id));
  const allVideoIds = Object.keys(dbMap);

  const results = [];

  for (const item of data.items) {
    const vid = item.id;
    const dbId = dbMap[vid];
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
    if (score >= 70) classification = "A";
    else if (score >= 40) classification = "B";
    else classification = "C";

    results.push({
      dbId, vid, title, channel, views, likes, comments, duration,
      publishedAt: publishedAt.toISOString(), score, classification, recencyBonus
    });
  }

  // Mark missing videos as C with score 0
  for (const vid of allVideoIds) {
    if (!foundIds.has(vid)) {
      results.push({
        dbId: dbMap[vid], vid, title: "NOT FOUND", channel: "", views: 0,
        likes: 0, comments: 0, duration: 0, publishedAt: "", score: 0,
        classification: "C", recencyBonus: 0
      });
    }
  }

  // Sort by score desc
  results.sort((a, b) => b.score - a.score);

  // Output as JSON
  console.log(JSON.stringify(results, null, 2));
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
