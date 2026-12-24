// Тексты для ElevenLabs пачками: одна строка = одна реплика. node assets_src/vo_text.mjs > пачки.json
import { VO, TALK } from '../src/vo_lines.js';
const G = [['shouting', ['swing', 'hurt', 'abl', 'ult', 'streak', 'boss', 'tree', 'task', 'ride']], ['', ['kill', 'done', 'fail', 'up', 'help', 'buy', 'stop', 'win', 'hail', 'hail_klaus', 'hail_sneg', 'hail_nut']], ['tired', ['low', 'down', 'over', 'idle']]], out = [];
for (const h in VO) { let n = 0; for (const [tag, ks] of G) { const L = ks.flatMap(k => (VO[h][k] || []).map((t, i) => [k, i, t])); out.push({ id: `${h}_${++n}`, h, tag: h === 'sneg' && tag === 'shouting' ? 'sharp' : tag, L }); } out.push({ id: `${h}_${++n}`, h, tag: '', L: TALK.flatMap((d, i) => d.map(([k, t], j) => k === h && ['talk', `${i}_${j}`, t]).filter(Boolean)) }); }
for (const b of out) b.text = b.L.map(([, , t], i) => (i ? '[long pause] ' : b.tag ? `[${b.tag}] ` : '') + t).join(' ');
console.log(JSON.stringify(out, null, 1));
