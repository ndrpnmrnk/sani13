// Весь баланс игры в одном файле.
export const MAXP = 4, HERO_IDS = ['klaus', 'sneg', 'nut', 'kramp', 'samo', 'matr'], FREE = ['klaus', 'sneg', 'nut', 'kramp'];
export const HEROES = {
  klaus: { name: 'Клаус', role: 'Рубака', color: '#d8323f', hp: 5, speed: 5.4, dmg: 2, cd: .42, range: 2.7, arc: 1.15, kb: 1.1, bars: [4, 4, 4], aCd: 7,
    k: ['Топор', 'Рубит широкой дугой'], a: ['Мешок по кругу', 'Крутит мешок, бьёт всех вокруг и сам неуязвим'], u: ['Чёрный список', 'Кидает мешок со взрывчаткой'] },
  sneg: { name: 'Снегурка', role: 'Стрелок', color: '#7fd6ff', hp: 4, speed: 5.7, dmg: .55, cd: .085, range: 15, arc: 0, kb: .22, mag: 40, reload: 1.3, bars: [3, 5, 3], aCd: 8,
    k: ['Автомат Томпсона', 'Стреляет очередями, бьёт далеко'], a: ['Ледяная нота', 'Замораживает толпу, по ней двойной урон'], u: ['Последний вальс', 'Метель сковывает всех вокруг'] },
  nut: { name: 'Щелкунчик', role: 'Танк', color: '#ffb347', hp: 6, speed: 4.8, dmg: 3, cd: .5, range: 2.45, arc: .8, kb: 2.6, bars: [5, 3, 4], aCd: 9,
    k: ['Кулаки-поршни', 'Бьют сильно и отбрасывают'], a: ['Парадный щит', 'Держит удар и стягивает врагов на себя'], u: ['Крепкий орешек', 'Ядро пробивает всё насквозь'] },
  kramp: { name: 'Крампус', role: 'Добытчик', color: '#c65cff', hp: 5, speed: 5.2, dmg: 1.7, cd: .5, range: 5.4, arc: 0, kb: .5, width: .62, bars: [4, 4, 3], aCd: 6.5,
    k: ['Цепь с крюком', 'Достаёт всех на одной линии'], a: ['Взыскание', 'Подтягивает врагов цепями'], u: ['Оплата долгов', 'На печати враги горят и дают вдвое больше гаек'] },
  samo: { name: 'Самоварщик', role: 'Инженер', color: '#5fe0a8', hp: 5, speed: 5.0, dmg: .5, cd: .11, range: 4.6, arc: .42, kb: .35, bars: [4, 3, 3], aCd: 11, steam: 1,
    k: ['Паровая пушка', 'Обдаёт паром всех перед собой'], a: ['Турель-самовар', 'Ставит самовар, он стреляет сам'], u: ['Кипяток', 'Ошпаривает большую площадь'], p: 'Чинит поезд вдвое быстрее' },
  matr: { name: 'Матрёшка', role: 'Живучая', color: '#ff6fa8', hp: 2, speed: 5.1, dmg: 1.3, cd: .27, range: 2.3, arc: 1.0, kb: .7, bars: [5, 4, 3], aCd: 5.5, shells: 3,
    k: ['Два топорика', 'Быстро рубит вблизи'], a: ['Волчок', 'Раскручивается и пролетает сквозь толпу'], u: ['Семейка', 'Выпускает кукол, они бегут и взрываются'], p: 'Вместо гибели сбрасывает оболочку: меньше, но быстрее' },
};
export const T = { elf: 0, snowman: 1, ginger: 2, mimic: 3, deer: 4, boss: 5, head: 6, wolf: 7, sled: 8, jack: 9, treem: 10, frost: 11, stag: 12, rival: 13 };
export const BOSS = new Set([5, 12, 13]);
export const E = [
  { k: 'elf', hp: 1, r: .38, sp: 3.7, dmg: 1, td: .45, reach: .95, wind: .46, cd: 2.2, coal: .06, cost: .5 },
  { k: 'snowman', hp: 3, r: .55, sp: 1.8, dmg: 1, td: 1, reach: 7.2, wind: .5, cd: 2.9, coal: .3, cost: 2 },
  { k: 'ginger', hp: 10, r: .72, sp: 2.2, dmg: 1, td: 2, reach: 1.7, wind: .62, cd: 1.7, coal: .8, cost: 6 },
  { k: 'mimic', hp: 4, r: .55, sp: 3.0, dmg: 1, td: 1, reach: 1.2, wind: .36, cd: 1.2, coal: .5, cost: 3 },
  { k: 'deer', hp: 7, r: .7, sp: 3.4, dmg: 2, td: 2, reach: 9.5, wind: .9, cd: 3.2, coal: 1, cost: 6 },
  { k: 'boss', hp: 150, r: 1.35, sp: 1.7, dmg: 1, td: 3, reach: 9, wind: .8, cd: 1.6, coal: 3, cost: 40 },
  { k: 'head', hp: 1, r: .3, sp: 2.5, dmg: 1, td: 1, reach: .75, wind: .25, cd: 1.2, coal: 0, cost: 0 },
  { k: 'wolf', hp: 2.5, r: .5, sp: 5.2, dmg: 1, td: 1, reach: 1.1, wind: .4, cd: 1.5, coal: .15, cost: 2 },
  { k: 'sled', hp: 6, r: .85, sp: 6, dmg: 1, td: 1, reach: 2, wind: .5, cd: 2.4, coal: .5, cost: 4 },
  { k: 'jack', hp: 3, r: .5, sp: 3.0, dmg: 1, td: 1, reach: 1.25, wind: .4, cd: 1.3, coal: .2, cost: 3 },
  { k: 'treem', hp: 8, r: .7, sp: 2.5, dmg: 1, td: 2, reach: 1.7, wind: .55, cd: 1.6, coal: .8, cost: 5 },
  { k: 'frost', hp: 9, r: .6, sp: 2.5, dmg: 1, td: 2, reach: 1.6, wind: .5, cd: 1.5, coal: .6, cost: 6 },
  { k: 'stag', hp: 145, r: 1.7, sp: 6, dmg: 2, td: 3, reach: 3, wind: 1.0, cd: 2.6, coal: 0, cost: 60 },
  { k: 'rival', hp: 180, r: 1.9, sp: 5, dmg: 1, td: 2, reach: 6, wind: 1.1, cd: 2.4, coal: 0, cost: 80 },
];
export const hpMul = (t, leg, n) => BOSS.has(t) ? .4 + .5 * n : t === T.elf || t === T.head ? (leg > 6 ? 1 + (leg - 6) * .2 : 1) : 1 + Math.max(0, leg - 2) * .1;
// вагоны и навесное: цена в гайках
export const CARS = { coach: { n: 'Пассажирский', cost: 0 }, gun: { n: 'Оружейный', cost: 90, d: 'Два пулемёта у окон' }, med: { n: 'Лазарет', cost: 80, d: 'Внутри лечит' }, work: { n: 'Мастерская', cost: 85, d: 'Сама латает дыры' }, coal: { n: 'Угольный', cost: 70, d: 'Топит сам, +20 мест для угля' } };
// запас угля: ящик растёт с каждым бункером, угольный вагон добавляет ещё
export const BUNK = [18, 28, 40, 54]; export const capOf = (mods, cars) => BUNK[Math.min(3, mods.bunker || 0)] + (cars.includes('coal') ? 20 : 0);
export const MODS = { bunker: { n: 'Бункер', cost: 42, d: 'Больше места для угля', max: 3 }, ram: { n: 'Таран', cost: 60, d: 'Сносит завалы на ходу' }, vent: { n: 'Паровые клапаны', cost: 70, d: 'Ошпаривает тех, кто лезет на борт' }, spike: { n: 'Шипы', cost: 65, d: 'Ранят тех, кто бьёт по стенам' }, armor: { n: 'Броня', cost: 75, d: 'Стены держат на удар больше', max: 2 } };
export const ITEMS = { cracker: { n: 'Хлопушка', cost: 14, d: 'Взрыв. Бросок на F' }, aid: { n: 'Аптечка', cost: 16, d: 'Лечит вас. Нажмите F' }, trap: { n: 'Капкан', cost: 12, d: 'Держит врага. Ставится на F' } };
export const SKILLS = { hp: { n: 'Здоровье', cost: 24, max: 3 }, dmg: { n: 'Оружие', cost: 26, max: 4 }, speed: { n: 'Скорость', cost: 20, max: 3 }, cd: { n: 'Умение', cost: 24, max: 3 }, ult: { n: 'Ульт', cost: 24, max: 2 } };
export const STALLS = { heal: 'Буфет', smith: 'Оружейник', oracle: 'Гадалка', goods: 'Лавка', fuel: 'Угольщик', cars: 'Депо вагонов', master: 'Мастер' };
export const lv = (p, k) => (p.up && p.up[k]) || 0;
export function stats(p) {
  const h = HEROES[p.hero], s = p.shell || 0;
  return { hp: h.hp + lv(p, 'hp'), speed: h.speed * (1 + .08 * lv(p, 'speed')) * (1 + s * .13), dmg: h.dmg * (1 + .2 * lv(p, 'dmg')), aCd: h.aCd * Math.pow(.84, lv(p, 'cd')), range: h.range, arc: h.arc, cd: h.cd * (1 - s * .1), mag: h.mag || 0, spin: 1.4, scale: 1 - s * .19 };
}
export const price = (cost, n, bought = 0) => Math.round(cost * (.55 + .45 * n) * (1 + .35 * bought));
// лутбоксы
export const BOX = { price: 100, dup: 35, pity: 10, odds: { hero: .08, outfit: .56, paint: .36 } };
export const OUTFITS = { klaus: ['Инспектор', 'Старый капитан'], sneg: ['Рубиновая прима', 'Лунная вдова'], nut: ['Гвардеец', 'Слоновая кость'], kramp: ['Красный пристав', 'Белый коллектор'], samo: ['Морской механик', 'Дед с юга'], matr: ['Малахит', 'Полночная'] };
export const PAINTS = ['Рубиновый', 'Полярный', 'Лесной', 'Чёрная сотня'].map((n, i) => i === 3 ? 'Ночной экспресс' : n);
export const HEAT = { coal: 17, drain: 2.25, start: 80 };
export const speedOf = h => h <= 0 ? 0 : 5.2 + h * .055;
