import fs from 'node:fs';

const apiKey = process.env.YOUTUBE_API_KEY;
if (!apiKey) {
  console.error('YOUTUBE_API_KEY 환경변수가 없습니다.');
  process.exit(1);
}

const videos = JSON.parse(fs.readFileSync('videos.json', 'utf-8'));
if (!Array.isArray(videos) || videos.length === 0) {
  console.log('videos.json에 추적할 영상이 없습니다.');
  process.exit(0);
}

const ids = videos.map(v => v.id).join(',');
const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${ids}&key=${apiKey}`;

const res = await fetch(url);
const data = await res.json();

if (data.error) {
  console.error('YouTube API 오류:', data.error.message);
  process.exit(1);
}

const historyPath = 'data/history.json';
let history = {};
if (fs.existsSync(historyPath)) {
  history = JSON.parse(fs.readFileSync(historyPath, 'utf-8'));
}

const now = new Date();
// 한국 시간(KST, UTC+9) 기준으로 날짜를 나눠서 자정 기준 집계가 맞도록 함
const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
const dateStr = kst.toISOString().slice(0, 10);

const byId = {};
for (const item of data.items || []) {
  byId[item.id] = {
    title: item.snippet.title,
    viewCount: parseInt(item.statistics.viewCount, 10),
  };
}

for (const v of videos) {
  const info = byId[v.id];
  if (!info) {
    console.warn(`영상을 찾을 수 없음: ${v.id}`);
    continue;
  }
  if (!history[v.id]) history[v.id] = { title: info.title, label: v.label || null, snapshots: {} };
  history[v.id].title = info.title;
  history[v.id].label = v.label || null;
  history[v.id].snapshots[dateStr] = info.viewCount;
}

fs.mkdirSync('data', { recursive: true });
fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));
fs.writeFileSync('data/lastUpdated.json', JSON.stringify({ updatedAt: now.toISOString() }, null, 2));

console.log('업데이트 완료:', dateStr);
