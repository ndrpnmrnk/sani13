// Версия правил. Клиент и сервер говорят на одном языке, только если папка shared у них одинаковая.
// Скрипт складывает в server/vers готовые правила нескольких последних версий: начатый забег после обновления доигрывается на своих.
// Запускать после любых правок в shared, до сборки: node scripts/rules.mjs
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync, mkdirSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), KEEP = 5;
export function hash(dir = path.join(ROOT, 'shared')) { const h = createHash('sha1'); for (const f of readdirSync(dir).filter(f => f.endsWith('.js')).sort()) h.update(f + '\0' + readFileSync(path.join(dir, f), 'utf8') + '\0'); return h.digest('hex').slice(0, 8); }
export const current = () => { try { return readFileSync(path.join(ROOT, 'src/rules.js'), 'utf8').match(/'([0-9a-f]{8})'/)[1]; } catch { return ''; } };
export async function bundle(entry, out) { const { build } = await import('esbuild'); await build({ entryPoints: [entry], bundle: true, minify: true, format: 'esm', target: 'es2022', charset: 'utf8', outfile: out, logLevel: 'error' }); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const V = path.join(ROOT, 'server/vers'), H = hash(); mkdirSync(V, { recursive: true }); let list = []; try { list = JSON.parse(execSync('git show HEAD:server/vers/list.json', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })); } catch { try { list = JSON.parse(readFileSync(path.join(V, 'list.json'), 'utf8')).filter(k => k !== current()); } catch { } }
  list = [...list.filter(k => k !== H && existsSync(path.join(V, k + '.js'))), H].slice(-KEEP); await bundle(path.join(ROOT, 'server/entry.js'), path.join(V, H + '.js')); for (const f of readdirSync(V)) if (/^[0-9a-f]{8}\.js$/.test(f) && !list.includes(f.slice(0, 8))) rmSync(path.join(V, f));
  writeFileSync(path.join(V, 'list.json'), JSON.stringify(list)); writeFileSync(path.join(V, 'index.js'), `// Собрано scripts/rules.mjs. Порядок от старой версии к новой\n${list.map(k => `import * as v${k} from './${k}.js';`).join('\n')}\nexport const LIST = ${JSON.stringify(list)}, VERS = { ${list.map(k => `'${k}': v${k}`).join(', ')} };\n`); writeFileSync(path.join(ROOT, 'src/rules.js'), `// Собрано scripts/rules.mjs\nexport const RULES = '${H}';\n`); console.log('правила', H, 'на сервере', list.join(' '));
}
// у каждого героя и облика должен быть портрет для меню выбора
{ const { HERO_IDS } = await import('../shared/data.js'), no = HERO_IDS.flatMap(h => ['', '_o1', '_o2'].map(o => `p_${h}${o}.webp`)).filter(f => !existsSync(path.join(ROOT, 'public/assets', f))); if (no.length) { console.error('нет портретов: ' + no.join(' ')); process.exit(1); } }
