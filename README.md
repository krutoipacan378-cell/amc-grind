# AMC Grind

Личный тренажёр для подготовки к AMC 10: конспекты, приёмы, задачи в стиле AMC, повторение ошибок. Режимы: пробный экзамен, скорость, «решать или пропустить», задачи вперемешку и архив настоящих вариантов (ссылки на AoPS Wiki, бланк и подсчёт балла здесь). Все задачи свои, оригинальных условий здесь нет.

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | сайт на http://localhost:5180 |
| `npm run verify` | пересчитывает все ответы скриптами из `verify/`; `npm run verify cp-sum-product` одну тему |
| `npm run check` | типы, тесты и проверка ответов |
| `npm run build` | `check` и сборка; с несошедшимся ответом не соберётся |
| `node scripts/e2e.mjs` | сквозная проверка в Chrome, нужен запущенный `npm run dev`; на сборке вдвое быстрее: `npx vite preview --port 5199` и адрес первым аргументом |
| `npm run deploy` | сборка и публикация в ветку `gh-pages` |

Для проверки ответов нужен Python с sympy: `python -m venv .venv`, затем `.venv/Scripts/python -m pip install sympy`.

## Как добавить тему

1. `content/<блок>/<тема>/` с файлами `notes.md`, `tricks.md`, `problems.md`. Образец: `content/cp/cp-sum-product`. Имя темы берётся из `src/content/syllabus.ts`.
2. `verify/<блок>/<тема>.py`: `@problem` на каждую задачу (перебор, дроби, sympy), `@simulate` для вероятности и матожидания, `@notes` с проверкой всех примеров конспекта и приёмов.
3. `npm run check`.

`scripts/icons.mjs` перерисовывает значки для телефона из `public/icon.svg`. Сайт работает без интернета: `src/sw.js` сохраняет файлы сборки.

Режимы: `src/lib/speed.ts`, `src/lib/skip.ts`, `src/lib/archive.ts`, их экраны одноимённые в `src/pages`. Вышел новый AMC 10: добавить год в `src/lib/archive.ts`. Прогноз балла на карте считает `forecast` в `src/lib/stats.ts`.

## Как добавить вариант экзамена

`content/mock/mock-4/problems.md`: 25 задач от #1 до #25, в заголовке каждой ещё и тема программы (`=== mock-4-1 #1 al-linear`). Проверка ответов в `verify/mock/mock-4.py`, номер варианта добавить в `MOCKS` в `src/content/syllabus.ts`. Подсчёт баллов и сборный вариант: `src/lib/mock.ts`.

Справочник формул лежит в `content/formulas`: формула, расшифровка каждой буквы, пример. Для каждой формулы нужна проверка в `verify/formulas`, а буква без объяснения роняет тест.

Чертежи и числовые прямые пишутся текстом прямо в файлах темы, язык описан в `src/content/fig.ts`. Дизайн-система: `design/DESIGN.md`.
