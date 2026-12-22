// Весь баланс игры в одном файле.
export const MAXP = 4, HERO_IDS = ['klaus', 'sneg', 'nut', 'kramp', 'samo', 'matr'], FREE = ['klaus', 'sneg', 'nut', 'kramp'];
export const HEROES = {
  klaus: { name: 'Клаус', role: 'Рубака', color: '#d8323f', hp: 5, speed: 5.4, dmg: 2, cd: .42, range: 2.7, arc: 1.15, kb: 1.1, bars: [4, 4, 4], aCd: 7,
    k: ['Топор', 'Рубит широкой дугой'], a: ['Мешок по кругу', 'Крутит мешок, бьёт всех вокруг и сам неуязвим'], u: ['Чёрный список', 'Кидает мешок со взрывчаткой'] },
  sneg: { name: 'Снегурка', role: 'Стрелок', color: '#7fd6ff', hp: 4, speed: 5.7, dmg: .55, cd: .085, range: 15, arc: 0, kb: .22, mag: 40, reload: 1.3, bars: [3, 5, 3], aCd: 8,
    k: ['Автомат Томпсона', 'Стреляет очередями, бьёт далеко'], a: ['Ледяная нота', 'Замораживает толпу, по ней двойной урон'], u: ['Последний вальс', 'Метель сковывает всех вокруг'] },
  nut: { name: 'Щелкунчик', role: 'Танк', color: '#ffb347', hp: 6, speed: 4.8, dmg: 3, cd: .5, range: 2.45, arc: .8, kb: 2.6, bars: [5, 3, 4], aCd: 9,
    k: ['Кулаки-поршни', 'Бьют сильно и отбрасывают'], a: ['Парадный щит', 'Держит удар и стягивает врагов на себя'], u: ['Крепкий орешек', 'Ядро пробивает всё насквозь'] },
  kramp: { name: 'Крампус', role: 'Добытчик', color: '#c65cff', hp: 5, speed: 5.2, dmg: 1.7, cd: .5, range: 5.4, arc: 0, kb: -.6, width: .62, bars: [4, 4, 3], aCd: 6.5,
    k: ['Крюк на цепи', 'Бросает крюк, цепляет всех на линии и подтаскивает'], a: ['Взыскание', 'Подтягивает врагов цепями'], u: ['Оплата долгов', 'На печати враги горят и дают вдвое больше гаек'] },
  samo: { name: 'Самоварщик', role: 'Инженер', color: '#5fe0a8', hp: 5, speed: 5.0, dmg: .5, cd: .11, range: 4.6, arc: .42, kb: .35, bars: [4, 3, 3], aCd: 11, steam: 1,
    k: ['Паровая пушка', 'Обдаёт паром всех перед собой'], a: ['Турель-самовар', 'Ставит самовар, он стреляет сам'], u: ['Кипяток', 'Ошпаривает большую площадь'], p: 'Чинит поезд вдвое быстрее' },
  matr: { name: 'Матрёшка', role: 'Живучая', color: '#ff6fa8', hp: 2, speed: 5.1, dmg: 1.9, cd: .12, range: 8.5, arc: 0, kb: 1.5, width: .5, bars: [5, 4, 3], aCd: 9, shells: 3,
    k: ['Кукла-шар', 'Катит тяжёлый шар, он отскакивает и возвращается'], a: ['Внутрь!', 'Прячет себя и друга рядом: две секунды их не ранить, потом хлопок'], u: ['Семейка', 'Выпускает кукол, они бегут и взрываются'], p: 'Вместо гибели сбрасывает оболочку: меньше, но быстрее' },
};
export const T = { elf: 0, snowman: 1, ginger: 2, mimic: 3, deer: 4, boss: 5, head: 6, wolf: 7, sled: 8, jack: 9, treem: 10, frost: 11, stag: 12, rival: 13, table: 14, clock: 15, gold: 16 };
export const BOSS = new Set([5, 12, 13, 14, 15]), RIDEB = new Set(['stag', 'rival']);   // RIDEB нападают на ходу, остальные ждут на пути
export const E = [
  { k: 'elf', hp: 1, r: .38, sp: 3.7, dmg: 1, td: .45, reach: .95, wind: .46, cd: 2.2, coal: .012, cost: .5 },
  { k: 'snowman', hp: 3, r: .55, sp: 1.8, dmg: 1, td: 1, reach: 7.2, wind: .5, cd: 2.9, coal: .06, cost: 2 },
  { k: 'ginger', hp: 10, r: .72, sp: 2.2, dmg: 1, td: 2, reach: 1.7, wind: .62, cd: 1.7, coal: .22, cost: 6 },
  { k: 'mimic', hp: 4, r: .55, sp: 3.0, dmg: 1, td: 1, reach: 1.2, wind: .36, cd: 1.2, coal: .15, cost: 3 },
  { k: 'deer', hp: 7, r: .7, sp: 3.4, dmg: 2, td: 2, reach: 9.5, wind: .9, cd: 3.2, coal: .25, cost: 6 },
  { k: 'boss', hp: 150, r: 1.35, sp: 1.7, dmg: 1, td: 3, reach: 9, wind: .8, cd: 1.6, coal: 3, cost: 40 },
  { k: 'head', hp: 1, r: .3, sp: 2.5, dmg: 1, td: 1, reach: .75, wind: .25, cd: 1.2, coal: 0, cost: 0 },
  { k: 'wolf', hp: 2.5, r: .5, sp: 5.2, dmg: 1, td: 1, reach: 1.1, wind: .4, cd: 1.5, coal: .04, cost: 2 },
  { k: 'sled', hp: 6, r: .85, sp: 6, dmg: 1, td: 1, reach: 2, wind: .5, cd: 2.4, coal: .14, cost: 4 },
  { k: 'jack', hp: 3, r: .5, sp: 3.0, dmg: 1, td: 1, reach: 1.25, wind: .4, cd: 1.3, coal: .05, cost: 3 },
  { k: 'treem', hp: 8, r: .7, sp: 2.5, dmg: 1, td: 2, reach: 1.7, wind: .55, cd: 1.6, coal: .2, cost: 5 },
  { k: 'frost', hp: 9, r: .6, sp: 2.5, dmg: 1, td: 2, reach: 1.6, wind: .5, cd: 1.5, coal: .16, cost: 6 },
  { k: 'stag', hp: 145, r: 1.7, sp: 6, dmg: 2, td: 3, reach: 3, wind: 1.0, cd: 2.6, coal: 0, cost: 60 },
  { k: 'rival', hp: 180, r: 1.9, sp: 5, dmg: 1, td: 2, reach: 6, wind: 1.1, cd: 2.4, coal: 0, cost: 80 },
  { k: 'table', hp: 165, r: 1.7, sp: 2.7, dmg: 1, td: 3, reach: 4, wind: .8, cd: 1.7, coal: 0, cost: 60 },
  { k: 'clock', hp: 185, r: 1.75, sp: 0, dmg: 1, td: 3, reach: 9, wind: .9, cd: 1.8, coal: 0, cost: 60 },
  { k: 'elfg', hp: 7, r: .42, sp: 6.1, dmg: 0, td: 0, reach: 0, wind: 1, cd: 9, coal: 0, cost: 1 },
];
export const hpMul = (t, leg, n) => BOSS.has(t) ? (.4 + .5 * n) * (leg < 4 ? .82 : 1) : t === T.elf || t === T.head ? (leg > 6 ? 1 + (leg - 6) * .2 : 1) : 1 + Math.max(0, leg - 2) * .1;
// вагоны и навесное: цена в гайках
export const CARS = { coach: { n: 'Пассажирский', cost: 0 }, gun: { n: 'Оружейный', cost: 90, d: 'Два пулемёта у окон' }, med: { n: 'Лазарет', cost: 80, d: 'Внутри лечит' }, work: { n: 'Мастерская', cost: 85, d: 'Сама латает дыры' }, coal: { n: 'Угольный', cost: 70, d: 'Топит сам, +20 мест для угля' },
  kitch: { n: 'Ресторан', cost: 75, d: 'Чашка шоколада каждому раз в перегон. Держите E у стойки' }, tesla: { n: 'Электровагон', cost: 110, d: 'Сам бьёт током тех, кто лезет рядом' }, casino: { n: 'Казино', cost: 65, d: 'E у рулетки: ставка 10 гаек' }, armor: { n: 'Броневагон', cost: 95, d: 'Он и соседние вагоны держат вдвое больше ударов' } };
export const BUNK = [18, 28, 40, 54]; export const capOf = (mods, cars) => BUNK[Math.min(3, mods.bunker || 0)] + (cars.includes('coal') ? 20 : 0);
export const FURN_UP = [40, 65, 100], BUNK_UP = [32, 50, 76], FUEL_K = [1, .87, .76, .66];   // топка: чем выше уровень, тем медленнее гаснет
export const MODS = { ram: { n: 'Таран', cost: 60, d: 'Сносит завалы на ходу' }, vent: { n: 'Паровые клапаны', cost: 70, d: 'Ошпаривает тех, кто лезет на борт' }, spike: { n: 'Шипы', cost: 65, d: 'Ранят тех, кто бьёт по стенам' }, armor: { n: 'Броня', cost: 75, d: 'Стены держат на удар больше', max: 2 }, horn: { n: 'Гудок', cost: 55, d: 'Раз в 20 секунд оглушает всех рядом с поездом' }, turbo: { n: 'Турбины', cost: 60, d: 'Поезд едет на 10% быстрее' }, cool: { n: 'Охлаждение', cost: 45, d: 'Пулемёты греются вдвое медленнее' }, bunker: { n: 'Бункер', cost: 0, max: 3 } };
export const SHOPMODS = ['ram', 'vent', 'spike', 'armor', 'horn', 'turbo', 'cool'];
// предметы в карман: два места, клавиши F и G
export const ITEMS = { cocoa: { n: 'Чашка шоколада', cost: 14, d: 'Лечит 2 сердца и ускоряет на 6 секунд' }, cracker: { n: 'Хлопушка', cost: 14, d: 'Бросок со взрывом' }, frostb: { n: 'Морозная бомба', cost: 16, d: 'Замораживает толпу на 4 секунды' }, barr: { n: 'Баррикада', cost: 14, d: 'Ставит стенку. У дыры сразу её заделывает' }, trap: { n: 'Капкан', cost: 12, d: 'Держит врага' }, molo: { n: 'Горючая смесь', cost: 16, d: 'Поджигает площадку' }, magn: { n: 'Магнит', cost: 10, d: 'Стягивает к вам уголь и даёт 2 куска' }, keg: { n: 'Бочка горючего', cost: 18, d: 'Поезду: полный жар в топке', train: 1 }, weld: { n: 'Ремкомплект', cost: 20, d: 'Поезду: чинит все стены на один удар', train: 1 },
  bengal: { n: 'Бенгальский огонь', cost: 14, d: 'Слепит всех вокруг, три секунды они стоят' }, sledr: { n: 'Санки-таран', cost: 18, d: 'Едете туда, куда целитесь, и сносите всех на пути' }, lure: { n: 'Мешок-приманка', cost: 15, d: 'Враги бегут к мешку, потом он взрывается' } };
// улучшения героя: карты у гадалки, r — редкость (0 обычная, 1 редкая, 2 золотая)
export const SKILLS = { hp: { n: 'Крепкое сердце', d: '+1 сердце', max: 3, r: 0 }, dmg: { n: 'Тяжёлая рука', d: 'Урон +20%', max: 4, r: 0 }, speed: { n: 'Лёгкий шаг', d: 'Бег +8%', max: 3, r: 0 }, cd: { n: 'Второй вздох', d: 'Умение готово на 16% быстрее', max: 3, r: 0 }, ult: { n: 'Кураж', d: 'Ульт копится на 30% быстрее', max: 2, r: 0 }, fix: { n: 'Золотые руки', d: 'Чините на 40% быстрее', max: 2, r: 0 }, back: { n: 'Крепкая спина', d: 'Носите на 2 куска угля больше', max: 2, r: 0 },
  crit: { n: 'Меткий глаз', d: '15% ударов бьют вдвое', max: 2, r: 1 }, vamp: { n: 'Жажда', d: 'Каждые 25 побед лечат сердце', max: 2, r: 1 }, skin: { n: 'Ледяная корка', d: 'Раз в 18 секунд удар не ранит', max: 1, r: 1 }, purse: { n: 'Нюх на гайки', d: 'Гаек с врагов +20%', max: 2, r: 1 }, dash: { n: 'Вихрь', d: 'Рывок готов на 30% быстрее', max: 1, r: 1 },
  blast: { n: 'Искра', d: '12% врагов взрываются', max: 1, r: 2 }, life: { n: 'Ангел-хранитель', d: 'Раз в перегон встаёте сами', max: 1, r: 2 } };
export const upCost = leg => 20 + leg * 3, REFR = 6;
export const STALLS = { up: 'Гадалка', heal: 'Буфет', goods: 'Лавка', flea: 'Барахолка', fuel: 'Угольщик', cars: 'Депо', master: 'Мастер' };
// мебель с барахолки: v — сила на уровнях 1, 2, 3
export const FU = { gram: { n: 'Граммофон', cost: 34, v: [8, 13, 20], d: v => `Умения готовы на ${v}% быстрее` }, stove: { n: 'Буржуйка', cost: 38, v: [16, 11, 7], d: v => `Рядом с ней +1 сердце раз в ${v} с` }, spot: { n: 'Прожектор', cost: 30, v: [25, 40, 60], d: v => `Враги рядом с поездом медленнее на ${v / 2}%` }, samov: { n: 'Чайный столик', cost: 28, v: [6, 10, 15], d: v => `Бег в поезде быстрее на ${v}%` }, rack: { n: 'Оружейная стойка', cost: 40, v: [6, 10, 15], d: v => `Урон всех +${v}%` }, bank: { n: 'Копилка', cost: 30, v: [10, 18, 28], d: v => `Гаек с врагов +${v}%` }, sold: { n: 'Заводной солдатик', cost: 44, v: [1, 1.7, 2.6], d: v => `Стреляет сам, урон ${v}` }, tools: { n: 'Ящик мастера', cost: 28, v: [25, 45, 70], d: v => `Ремонт быстрее на ${v}%` }, disco: { n: 'Зеркальный шар', cost: 32, v: [12, 20, 30], d: v => `Ульт копится на ${v}% быстрее` }, charm: { n: 'Оберег', cost: 36, v: [30, 50, 75], d: v => `Поднимаете друзей на ${v}% быстрее, раненые держатся дольше` } };
export const FK = Object.keys(FU), upFu = (k, l) => Math.round(FU[k].cost * (l === 1 ? .9 : 1.5));
export const spentFu = (k, l) => FU[k].cost + (l > 1 ? upFu(k, 1) : 0) + (l > 2 ? upFu(k, 2) : 0), SCRAP = .4;   // разбор мебели возвращает 40% гаек
export const fuv = (F, k) => { const q = F && F.find(f => f.k === k); return q ? FU[k].v[q.l - 1] : 0; };
// условия пути: выбираются на развилке
export const WAYS = { calm: { n: 'Тихо', d: 'Врагов меньше, гаек меньше', e: .72, g: .85 }, rich: { n: 'Богатый груз', d: 'Гаек на 40% больше', e: 1.08, g: 1.4 }, dark: { n: 'Засада', d: 'Врагов больше, гаек на 70% больше, +12 бубенцов', e: 1.32, g: 1.7, b: 12 }, coal: { n: 'Склад угля', d: 'Сразу +12 угля', e: 1, g: 1, c: 12 }, frost: { n: 'Метель', d: 'Топка гаснет быстрее, зато +1 карта улучшения', e: .95, g: 1, h: 1.25, u: 1 } };
export const MGH = { shot: .0165, cool: .24, lock: 1.6 };   // перегрев пулемёта: около 4,5 секунд огня подряд
export const lv = (p, k) => (p.up && p.up[k]) || 0;
export function stats(p, F) {
  const h = HEROES[p.hero], s = p.shell || 0;
  return { hp: h.hp + lv(p, 'hp'), speed: h.speed * (1 + .08 * lv(p, 'speed')) * (1 + s * .13) * (p.lv ? 1 + fuv(F, 'samov') / 100 : 1), dmg: h.dmg * (1 + .2 * lv(p, 'dmg')) * (1 + fuv(F, 'rack') / 100), aCd: h.aCd * Math.pow(.84, lv(p, 'cd')) * (1 - fuv(F, 'gram') / 100), range: h.range, arc: h.arc, cd: h.cd * (1 - s * .1), mag: h.mag || 0, spin: 1.4, scale: 1 - s * .19, dash: 1.05 * (lv(p, 'dash') ? .7 : 1) };
}
export const price = (cost, n, bought = 0) => Math.round(cost * (.55 + .45 * n) * (1 + .3 * bought));
// уровень аккаунта: силы не даёт, только открывает новое в забегах
export const XPL = l => 60 + l * 45, LVMAX = 20;
export const UNLOCK = { 2: ['item', 'frostb'], 3: ['fu', 'sold'], 4: ['car', 'kitch'], 5: ['item', 'molo'], 6: ['mod', 'horn'], 7: ['fu', 'charm'], 8: ['car', 'tesla'], 9: ['item', 'keg'], 10: ['mod', 'cool'], 11: ['fu', 'disco'], 12: ['car', 'casino'], 14: ['item', 'weld'] };
export const levelOf = xp => { let l = 1, x = xp || 0; while (l < LVMAX && x >= XPL(l)) { x -= XPL(l); l++; } return [l, l >= LVMAX ? 1 : x / XPL(l)]; };
export const openAt = (t, k, l) => !Object.entries(UNLOCK).some(([q, [a, b]]) => a === t && b === k && l < +q);
// лутбоксы
export const BOX = { price: 100, dup: 35, pity: 10, odds: { hero: .08, outfit: .56, paint: .36 } };
export const OUTFITS = { klaus: ['Полярник', 'Старый капитан'], sneg: ['Рубиновая прима', 'Лунная вдова'], nut: ['Гвардеец', 'Стальной рыцарь'], kramp: ['Пристав', 'Костяной лесник'], samo: ['Водолаз', 'Чайный мастер'], matr: ['Малахитовая', 'Полночная'] };
export const PAINTS = ['Рубиновый', 'Полярный', 'Лесной', 'Чёрная сотня'].map((n, i) => i === 3 ? 'Ночной экспресс' : n);
export const HEAT = { coal: 17, drain: 2.25, start: 80 };
export const speedOf = h => h <= 0 ? 0 : 5.2 + h * .055;
