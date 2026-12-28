// Сквозная проверка в настоящем Chrome: node scripts/e2e.mjs [url] [папка для скриншотов] [какие экраны, regex]
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { loadContent, loadMocks } from './load-content.mjs';

const url = process.argv[2] ?? 'http://localhost:5180/';
const shots = process.argv[3];
const only = new RegExp(process.argv[4] ?? '.');
if (shots) mkdirSync(shots, { recursive: true });
const executablePath = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const content = loadContent();
const mocks = loadMocks();
const browser = await puppeteer.launch({ executablePath, headless: true });
const ctx = await browser.createBrowserContext();
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => ['error', 'warn'].includes(m.type()) && errors.push(m.text()));

const size = (w, h = 812) => page.setViewport({ width: w, height: h, isMobile: w < 600, hasTouch: w < 600 });
const go = async (hash) => {
  await page.goto(`${url}#${hash}`);
  await page.waitForSelector('main > *');
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 150));
};
const text = (sel = 'main') => page.$eval(sel, (e) => e.innerText);
const shot = (name) => shots && page.screenshot({ path: join(shots, `${name}.png`), fullPage: true });
const choose = (k) => page.evaluate((k) => [...document.querySelectorAll('.choice')].find((c) => c.querySelector('.bubble').textContent === k).click(), k);
const click = (label) => page.evaluate((l) => {
  const b = [...document.querySelectorAll('main button, main a, dialog button')].find((x) => x.innerText.trim().startsWith(l));
  if (!b) throw new Error(`нет кнопки «${l}»`);
  b.click();
}, label);
const tick = () => new Promise((r) => setTimeout(r, 120));
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('amc-grind')));

const slug = 'cp-sum-product';
const ps = content[slug].problems;
await size(375);

// 1. Случайное касание не засчитывается
await go(`/topic/${slug}/practice/1`);
await page.waitForSelector('.choice');
await choose('A');
await tick();
assert.equal((await saved()).attempts.length, 0, 'касание засчиталось');

// 2. Неверно: разбор ошибки и подсказка есть, решения нет
await click('Ответить');
await tick();
let t = await text();
assert.match(t, /Неверно: A/);
assert.match(t, /Подсказка/);
assert.doesNotMatch(t, /Решение\. Ответ/);
await shot('wrong-375');
await click('Показать решение');
await tick();
assert.doesNotMatch(await text(), /Решение\. Ответ/, 'решение открылось с одного касания');
await click('Точно открыть');
await tick();
const gap = await page.evaluate(() => document.querySelector('.dock').getBoundingClientRect().top - document.querySelector('.panel--solution').getBoundingClientRect().top);
assert.ok(gap > 250, `решение видно только на ${gap}px`);
assert.match(await text(), /Решение\. Ответ D/);
let st = await saved();
assert.deepEqual([st.attempts.length, st.attempts[0].clean, st.attempts[0].solved, st.attempts[0].wrong], [1, false, false, 'A']);
assert.equal(st.reviews[ps[0].id].step, 0);
await click('Следующая задача');
await tick();

// 3. Верно с клавиатуры и автопереход; Shift+буква вычёркивает
await page.keyboard.down('Shift'); await page.keyboard.press('KeyA'); await page.keyboard.up('Shift');
await tick();
assert.ok(await page.$('.choice[data-out]'), 'Shift+A не вычеркнул');
await page.keyboard.press(`Key${ps[1].answer}`);
await page.keyboard.press('Enter');
await tick();
assert.match(await text(), /Верно/);
await page.waitForFunction(() => location.hash.endsWith('/3') && document.querySelector('h1').textContent.startsWith('Задача 3'), { timeout: 5000 });
await tick();

// 4. Ошибка, потом верно: «с ошибкой», повтор в тот же день не закрашивает
const bad = ps[2].answer === 'A' ? 'B' : 'A';
await choose(bad); await tick(); await click('Ответить'); await tick();
await choose(ps[2].answer); await tick(); await click('Ответить'); await tick();
st = await saved();
assert.deepEqual([st.attempts.at(-1).clean, st.attempts.at(-1).solved], [false, true]);

// Нажатие на вариант на экране «Сегодня» открывает задачу с этим же вариантом
await go('/');
await page.waitForSelector('.choice');
await choose('B');
await page.waitForFunction(() => location.hash.endsWith('/practice/4') && document.querySelector('.choice[data-state="selected"] .bubble')?.textContent === 'B', { timeout: 3000 });
for (let i = 3; i < ps.length; i++) {
  await go(`/topic/${slug}/practice/${i + 1}`);
  await choose(ps[i].answer); await tick(); await click('Ответить'); await tick();
}
await click('Открыть сводку');
await tick();
t = await text();
assert.match(t, /Решено чисто\s*5\s*из 7/);
assert.match(t, /Слабые места/);
await shot('summary-375');

// Автопереход отменяется касанием
await go(`/topic/${slug}/practice/2`);
await choose(ps[1].answer); await tick(); await click('Ответить'); await tick();
assert.match(await text(), /откроется сама/);
await page.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
await new Promise((r) => setTimeout(r, 2800));
assert.match(await page.url(), /practice\/2$/, 'автопереход не отменился');

// «Назад» в браузере возвращает на прежнее место карты
await go('/map');
await page.evaluate(() => window.scrollTo(0, 400)); await tick();
await page.evaluate(() => document.querySelectorAll('a.topic')[6].click());
await page.waitForFunction(() => location.hash.startsWith('#/topic/') && scrollY === 0);
await new Promise((r) => setTimeout(r, 500));
await page.goBack();
await page.waitForFunction(() => location.hash === '#/map' && scrollY === 400);

// 5. Чертёж закрыт, пока не нажата кнопка
await go(`/topic/${slug}/practice/5`);
assert.equal(await page.$('.figure-body'), null);
await click('Открыть чертёж');
await tick();
assert.ok(await page.$('.figure-body svg'));

// Черновик: страницы пишутся отдельно, переживают уход с задачи и не мешают ответу
await size(1440, 900); // смена телефона на компьютер перезагружает страницу
await page.waitForSelector('main > *');
await go(`/topic/${slug}/practice/3`);
await page.waitForSelector('.scratch svg');
const strokes = () => page.$$eval('.scratch path', (e) => e.length - 1);
const draw = async (dy) => {
  const b = await page.$eval('.scratch svg', (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y]; });
  await page.mouse.move(b[0] + 80, b[1] + dy); await page.mouse.down();
  await page.mouse.move(b[0] + 220, b[1] + dy + 30, { steps: 6 }); await page.mouse.up(); await tick();
};
await draw(40); await draw(80);
assert.equal(await strokes(), 2);
await click('Новая страница'); await tick();
assert.equal(await strokes(), 0, 'новая страница не пустая');
await draw(40);
await click('1'); await tick();
assert.equal(await strokes(), 2, 'первая страница потерялась');
await click('Убрать штрих'); await tick();
assert.equal(await strokes(), 1);
await draw(120);
await page.keyboard.down('Control'); await page.keyboard.press('KeyZ'); await page.keyboard.up('Control'); await tick();
assert.equal(await strokes(), 1, 'Ctrl+Z не убрал штрих');
await go('/map'); await go(`/topic/${slug}/practice/3`);
assert.equal(await strokes(), 1, 'черновик не пережил уход с задачи');
await click('2'); await tick(); await click('Стереть страницу'); await tick(); await click('Убрать страницу'); await tick();
assert.equal(await page.$$eval('.scratch-pages button', (e) => e.length), 1, 'лишняя страница не убралась');
await size(375);
await page.waitForSelector('main > *');
await tick();

// Формулы: у каждой есть буквы и пример, поиск идёт по всем разделам
await go('/formulas/ge');
await page.waitForSelector('.fx');
assert.ok(await page.$$eval('.fx', (xs) => xs.every((x) => x.querySelector('.katex') && x.querySelector('dt .katex') && x.querySelector('.example'))));
await page.type('.search input', 'Евклид');
await page.waitForFunction(() => document.querySelectorAll('.fx').length === 1);
assert.match(await text(), /Теория чисел[\s\S]*Алгоритм Евклида/);
await page.evaluate(() => [...document.querySelectorAll('.tab')].find((x) => x.textContent === 'Вероятность').click());
await page.waitForFunction(() => location.hash === '#/formulas/probability' && document.querySelectorAll('.fx').length > 10);

// 6. Завтра ошибки приходят на повторение
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('amc-grind'));
  const day = 864e5;
  for (const a of s.attempts) a.t -= day;
  for (const r of Object.values(s.reviews)) r.due = new Date(Date.now() - day / 2).toISOString().slice(0, 10);
  localStorage.setItem('amc-grind', JSON.stringify(s));
});
await page.reload();
await go('/mistakes/review');
await page.waitForSelector('.choice');
assert.match(await text('h1'), /Повторение, 1 из 2/);
for (let k = 0; k < 2; k++) {
  const id = (await saved()).reviews[ps[0].id].step === 0 && !(await saved()).attempts.some((a) => a.p === ps[0].id && a.mode === 'review') ? 0 : 2;
  await choose(ps[id].answer); await tick(); await click('Ответить'); await tick();
  await click(k ? 'Закончить' : 'Следующая задача'); await tick();
}
assert.match(await text(), /Чисто решено 2 из 2/);
assert.equal((await saved()).reviews[ps[0].id].step, 1);

// 7. Пробный экзамен: ответ окончательный, верный вариант не показан, пропуск, бланк, балл, разбор
const exam = mocks['mock-1'].problems;
const settle = () => new Promise((r) => setTimeout(r, 500));
await go('/train');
await page.evaluate(() => document.querySelector('.variants button').click()); await tick();
assert.match(await text('dialog[open]'), /Вариант 1[\s\S]*паузы нет/);
await click('Начать, 75');
const at = (n) => page.waitForFunction((n) => location.hash.endsWith(`/${n}`) && document.querySelector('.problem-num')?.textContent === String(n), {}, n);
await at(1);
assert.match(await text('.clock'), /7[45]:\d\d/);
assert.equal(await page.$('.level, .hint-ask, .figure-toggle'), null, 'на экзамене видна подсказка');
const wrongOf = (p) => (p.answer === 'A' ? 'B' : 'A');
await choose(exam[0].answer); await tick(); await click('Ответить'); await tick();
assert.match(await text('.verdict'), /Верно, \+6/);
await settle(); await click('Дальше'); await at(2);
await choose(wrongOf(exam[1])); await tick(); await click('Ответить'); await tick();
assert.match(await text('.verdict'), /Неверно, 0/);
assert.equal(await page.$('.choice[data-state="missed"], .choice[data-state="correct"]'), null, 'показан верный ответ');
await settle(); await click('Дальше'); await at(3);
await click('Пропустить'); await at(4); await tick();
await page.keyboard.press(`Key${exam[3].answer}`); await page.keyboard.press('Enter'); await tick();
assert.match(await text('.verdict'), /Верно/);
await page.keyboard.press('Enter'); await tick();
assert.match(page.url(), /\/4$/, 'второе нажатие проскочило итог');
await settle(); await page.keyboard.press('Enter'); await at(5);
await page.reload(); await page.waitForSelector('.choice'); await at(5);
await page.evaluate(() => document.querySelector('.band .btn').click()); await tick(); await click('Вернуться'); await tick();
await page.evaluate(() => document.querySelector('.band .btn').focus());
await page.keyboard.press('KeyB'); await tick();
assert.notEqual(await page.evaluate(() => document.activeElement.textContent), 'Бланк', 'Enter откроет бланк вместо ответа');
await page.keyboard.down('Shift'); await page.keyboard.press('KeyA'); await page.keyboard.up('Shift'); await tick();
await click('Пропустить'); await at(6); await go(page.url().split('#')[1].replace(/6$/, '5')); await at(5);
assert.ok(await page.$('.choice[data-out]'), 'вычеркнутое потерялось');
await click('Пропустить'); await at(6);
await page.evaluate(() => document.querySelector('.band .btn').click()); await tick();
assert.equal(await page.$$eval('.cells button', (e) => e.length), 25);
await page.evaluate(() => document.querySelectorAll('.cells button')[2].click()); await at(3);
await page.evaluate(() => document.querySelector('.band .btn').click()); await tick();
await click('Закончить'); await tick(); assert.match(await text('dialog[open]'), /Без ответа останутся 22/); await click('Сдать бланк'); 
await page.waitForSelector('.result-num');
assert.equal(await text('.result-num'), '45');
assert.match(await text(), /Верно 2, пропущено 22, ошибок 1/);
await page.waitForFunction((k) => document.querySelectorAll('.strip-status')[1].textContent === k, {}, `${wrongOf(exam[1])}, верно ${exam[1].answer}`);
await page.evaluate(() => document.querySelectorAll('.strip-row')[1].click()); await at(2);
assert.match(await text(), new RegExp(`Неверно: ${wrongOf(exam[1])}[\\s\\S]*Решение\\. Ответ ${exam[1].answer}`));
await click('Следующая задача'); await at(3);
assert.match(await text(), /Подсказка/); // пропущенную можно решить без часов
st = await saved();
assert.ok(st.reviews[exam[1].id] && !st.reviews[exam[2].id]);
await go('/mistakes');
await page.evaluate(() => [...document.querySelectorAll('.review')].find((a) => a.getAttribute('href').includes('mock-1-2')).click());
await page.waitForSelector('.choice');
assert.match(await text('h1'), /Повторение, 1 из 1/);

// Сборный вариант и звонок: время вышло, пока открыта задача
await go('/train');
await page.evaluate(() => [...document.querySelectorAll('.variants button')].at(-1).click()); await tick();
await click('Начать, 75'); await at(1); await page.waitForSelector('.choice');
const mixRun = (await saved()).mocks.at(-1);
assert.equal(new Set(mixRun.ids).size, 25);
await choose('A'); await tick(); await click('Ответить'); await tick();
await go('/train'); // открытая задача при перезагрузке допишет своё время поверх правки
const bell = await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('amc-grind'));
  const r = s.mocks.at(-1);
  r.start = Date.now() - 75 * 60e3 + 5000;
  localStorage.setItem('amc-grind', JSON.stringify(s));
  return r.start;
});
await page.reload();
await go(`/mock/${bell}/2`); await page.waitForSelector('.clock[data-low]');
await page.waitForSelector('.result-num', { timeout: 8000 });
assert.match(await text('.band-head'), /Время вышло/);

// 7а. Speed Drill: время копится, «не знаю» окончательно, набор переживает перезагрузку, итог и разбор
const all = new Map([...Object.values(content), ...Object.values(mocks)].flatMap((c) => c.problems.map((p) => [p.id, p])));
await go('/train/speed');
await click('2 минуты'); await click('Начать, 10');
await page.waitForFunction(() => location.hash.startsWith('#/speed/') && document.querySelector('.choice'));
const drill = (await saved()).speeds.at(-1);
assert.deepEqual([drill.goal, new Set(drill.ids).size], [2, 10]);
assert.ok(drill.ids.every((id) => all.get(id).level <= 10));
const onDrill = (n) => page.waitForFunction((n) => document.querySelector('.band-title')?.textContent === `${n} из 10` && document.querySelector('.problem-num')?.textContent === String(n), {}, n);
for (let i = 0; i < 10; i++) {
  await onDrill(i + 1);
  const p = all.get(drill.ids[i]);
  if (i === 1) await click('Не знаю');
  else { await choose(i === 2 ? wrongOf(p) : p.answer); await tick(); await click('Ответить'); }
  await tick();
  assert.match(await text('.verdict'), i === 1 ? /Не решена/ : i === 2 ? /Неверно/ : /Верно/);
  if (i === 1) assert.equal(await page.$('.choice[data-state="missed"]'), null, '«Не знаю» не показывает ответ');
  if (i === 3) { await page.reload(); await onDrill(5); continue; }
  await settle(); await click(i === 9 ? 'Итог' : 'Дальше');
}
await page.waitForSelector('.result-num');
assert.match(await text('h1'), /В темпе 8 из 10/);
await page.waitForFunction(() => document.querySelectorAll('.strip-status')[1].textContent === 'не решена');
st = await saved();
assert.ok(st.reviews[drill.ids[1]] && st.reviews[drill.ids[2]]);
assert.ok(st.speeds[0].spent[drill.ids[0]] > 100);
await page.evaluate(() => document.querySelectorAll('.strip-row')[1].click()); await page.waitForSelector('.panel--solution');
await shot('speed-review-375');

// 7б. Решать или пропустить: десять ситуаций с объяснением
await go('/train/skip'); await click('Начать');
for (let i = 0; i < 10; i++) {
  await page.waitForFunction((n) => document.querySelector('.situation .problem-num')?.textContent === String(n), {}, i + 1);
  await page.evaluate((i) => document.querySelectorAll('.duel button')[i % 2].click(), i); await tick();
  assert.match(await text('.situation .panel'), /(Верно|Невыгодно)[\s\S]+\d/);
  if (i < 2) await shot(`skip-${i}-375`);
  await click(i === 9 ? 'Итог' : 'Следующая');
}
await page.waitForSelector('.result-num');
await shot('skip-end-375');
const series = (await saved()).skips;
assert.deepEqual([series.length, series[0].n, String(series[0].ok)], [1, 10, await text('.result-num')]);

// 7в. Вперемешку: задачи только из начатых тем
await go('/train/mix'); await click('Начать, 7');
await page.waitForSelector('.choice');
assert.match(await text('h1'), /Вперемешку, 1 из [1-7]$/);
assert.equal(await page.$('.band-left'), null, 'название темы подсказывает приём');

// 7г. Архив: бланк на 75 минут, вставленные ответы, балл
await go('/train/archive');
assert.equal(await page.$$eval('.year', (e) => e.length), 54);
await page.evaluate(() => document.querySelector('.year[href$="2019A"]').click());
await page.waitForFunction(() => location.hash === '#/paper/2019A');
assert.equal(await page.$eval('.steps a', (a) => a.href), 'https://artofproblemsolving.com/wiki/index.php/2019_AMC_10A_Problems');
await click('Начать, 75'); await page.waitForSelector('.answers');
const mark = (n, k) => page.evaluate((n, k) => document.querySelectorAll('.answers li')[n - 1].querySelectorAll('button')['ABCDE'.indexOf(k)].click(), n, k);
await mark(1, 'A'); await tick(); await mark(2, 'C'); await tick(); await mark(3, 'C'); await tick(); await mark(4, 'D'); await tick(); await mark(4, 'D'); await tick();
await page.reload(); await page.waitForSelector('.answers');
assert.match(await text(), /Отмечено 3 из 25/);
await shot('paper-375');
await page.evaluate(() => document.querySelector('.band .btn').click()); await tick(); await click('Сдать бланк');
await page.waitForSelector('textarea');
await page.type('textarea', 'A B C'); await click('Посчитать'); await tick();
assert.match(await text('.alert'), /нашлось 3/);
await page.$eval('textarea', (e) => e.select()); await page.type('textarea', 'ABCDE'.repeat(5)); await click('Посчитать');
await page.waitForSelector('.result-num');
assert.equal(await text('.result-num'), '45');
await shot('paper-done-375');
await go('/train/archive');
assert.match(await text('.year[href$="2019A"]'), /45/);

// 7д. Без интернета открывается и та тема, в которую ещё не заходили (только собранная версия)
if ((await page.evaluate(() => fetch('./sw.js').then((r) => r.headers.get('content-type')))).includes('javascript')) {
  await page.evaluate(() => navigator.serviceWorker.ready.then((r) => r.active.state === 'activated' || new Promise((f) => r.active.addEventListener('statechange', f))));
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  const cut = async (offline) => {
    await page.setOfflineMode(offline);
    const sw = await browser.waitForTarget((x) => x.type() === 'service_worker');
    const cdp = await sw.createCDPSession();
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  };
  const before = errors.length;
  await cut(true);
  await page.reload(); await page.waitForSelector('main > *');
  await go('/topic/ge-volumes/notes'); await page.waitForSelector('.notes .katex');
  await go('/formulas/nt'); await page.waitForSelector('.fx');
  await cut(false);
  errors.length = before; // браузер сам пишет в консоль о потерянной сети
}

// 8. Все экраны: нет горизонтальной прокрутки, ошибок KaTeX и мелких кнопок
const routes = ['/', '/map', ...['counting', 'probability', 'nt', 'al', 'ge'].map((x) => `/formulas/${x}`), '/train', '/train/speed', '/train/skip', '/train/mix', '/train/archive', '/paper/2021FA', '/mistakes', '/more', '/glossary',
  ...Object.entries(content).flatMap(([s, c]) => [
    ...['notes', 'tricks', 'practice', 'summary'].map((x) => `/topic/${s}/${x}`),
    ...c.problems.map((_, i) => `/topic/${s}/practice/${i + 1}`),
  ])];
// Семь размеров идут одновременно, каждый в своём браузере и четырёх вкладках; замечания собираются все сразу
const problems = [];
const past = Date.now() - 3 * 36e5;
const running = Date.now();
const progress = await page.evaluate((past, running, a, b) => {
  const s = JSON.parse(localStorage.getItem('amc-grind'));
  const run = (start, ps, extra) => ({ start, ids: ps.map((p) => p.id), spent: Object.fromEntries(ps.map((p, i) => [p.id, 1e4 * (i + 3)])), ...extra });
  const answers = Object.fromEntries(a.filter((_, i) => i % 4 !== 2).map((p, i) => [p.id, i % 3 ? { k: p.answer, ok: true } : { k: p.answer === 'C' ? 'D' : 'C', ok: false }]));
  s.mocks = [run(past, a, { set: 'mock-1', end: past + 71 * 6e4, answers }), run(running, b, { set: 'mock-2', answers: { [b[1].id]: { k: 'A', ok: false }, [b[3].id]: { k: b[3].answer, ok: true } } })];
  // Несколько прошлых наборов: виден график
  const d = s.speeds[0];
  s.speeds.push(...[1, 2, 3, 4].map((i) => ({ ...d, start: d.start - i * 2 * 864e5, spent: Object.fromEntries(d.ids.map((id, j) => [id, (60 + 25 * i + 9 * j) * 1000])) })));
  s.papers.push({ ...s.papers[0], id: '2015B', start: past - 9 * 864e5, end: past - 9 * 864e5 + 1e6 }, { id: '2016A', start: running - 1000, marks: { 1: 'A', 2: 'B' } });
  return JSON.stringify(s);
}, past, running, exam, mocks['mock-2'].problems);
const pr = JSON.parse(progress);
routes.push(`/speed/${pr.speeds[0].start}`, `/speed/${pr.speeds[0].start}/2`, ...pr.papers.map((p) => `/paper/${p.start}`));
routes.push(`/mock/${past}`, ...exam.flatMap((_, i) => [`/mock/${past}/${i + 1}`, `/mock/${running}/${i + 1}`]));
const check = async (own, w, dark, part) => {
  const p = await own.newPage();
  await p.evaluateOnNewDocument((s) => { if (location.protocol.startsWith('http') && !localStorage.getItem('amc-grind')) localStorage.setItem('amc-grind', s); }, progress);
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && errors.push(m.text()));
  await p.setViewport({ width: w, height: w > 700 ? 900 : 812, isMobile: w < 600, hasTouch: w < 600 });
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }]);
  for (const r of routes.filter((_, i) => i % 4 === part)) {
    await p.goto(`${url}#${r}`);
    await p.waitForSelector('main > *');
    await p.evaluate(() => document.fonts.ready);
    await new Promise((f) => setTimeout(f, 80));
    if (/practice\/\d/.test(r)) {
      const f = await p.$('.figure-toggle');
      if (f) { await f.evaluate((b) => b.click()); await tick(); }
    }
    const bad = await p.evaluate(() => {
      const all = (sel) => [...document.querySelectorAll(sel)];
      const root = document.documentElement;
      return [
        root.scrollWidth > root.clientWidth && `горизонтальная прокрутка ${root.scrollWidth - root.clientWidth}px`,
        document.querySelector('.katex-error') && 'ошибка KaTeX',
        ...all('.formula-main, .formula-plain, .choice-value, .topic-name').filter((e) => e.scrollWidth > e.clientWidth + 2) // хвост знака корня выступает на 2px, ничего не обрезая
          .map((e) => `текст шире на ${e.scrollWidth - e.clientWidth}px: ${e.textContent.slice(0, 40)}`),
        ...all('main button, main a.btn, main a.year, main a.tab, .nav a').filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5 && e.textContent !== 'AMC Grind')
          .map((e) => `мелкая кнопка: ${e.textContent}`),
      ].filter(Boolean);
    });
    problems.push(...bad.map((b) => `${r} @${w}: ${b}`));
    if (shots && only.test(`${w}${dark ? 'd' : ''}${r.replace(past, 'done').replace(running, 'live')}`)) await p.screenshot({ path: join(shots, `${w}${dark ? 'd' : ''}${r.replaceAll('/', '_').replace(past, 'done').replace(running, 'live')}.png`), fullPage: true });
  }
  await p.close();
};
await Promise.all([[320, false], [375, true], [375, false], [768, false], [1040, false], [1440, true], [1440, false]].map(async (a) => {
  const own = await puppeteer.launch({ executablePath, headless: true });
  try { await Promise.all([0, 1, 2, 3].map((part) => check(own, ...a, part))); } finally { await own.close(); }
}));
if (problems.length) { console.error(problems.join('\n')); await browser.close(); process.exit(1); }
assert.deepEqual(errors, [], 'ошибки в консоли');
await browser.close();
console.log(`Сквозная проверка пройдена: экранов ${routes.length}, размеров 7`);
