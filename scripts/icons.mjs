// Растровые значки из public/icon.svg: iPhone и Android не берут SVG на домашний экран. Запускать после правки значка.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT } from './load-content.mjs';

const svg = readFileSync(join(ROOT, 'public/icon.svg'), 'utf8');
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const p = await b.newPage();
// Поле вокруг знака: система сама обрежет значок кругом или скруглит углы
for (const [name, size, pad] of [['icon-180', 180, 0.1], ['icon-192', 192, 0.1], ['icon-512', 512, 0.1]]) {
  await p.setViewport({ width: size, height: size });
  await p.setContent(`<style>body{margin:0;background:#00677f;display:grid;place-items:center;height:100vh}svg{width:${size * (1 - 2 * pad)}px;height:${size * (1 - 2 * pad)}px}</style>${svg}`);
  await p.screenshot({ path: join(ROOT, `public/${name}.png`) });
}
await b.close();
