# AMC Grind

Личный тренажёр для подготовки к AMC 10: конспекты, приёмы, задачи в стиле AMC, повторение ошибок. Все задачи свои, оригинальных условий здесь нет.

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | сайт на http://localhost:5180 |
| `npm run verify` | пересчитывает все ответы скриптами из `verify/`; `npm run verify cp-sum-product` одну тему |
| `npm run check` | типы, тесты и проверка ответов |
| `npm run build` | `check` и сборка; с несошедшимся ответом не соберётся |
| `node scripts/e2e.mjs` | сквозная проверка в Chrome, нужен запущенный `npm run dev` |
| `npm run deploy` | сборка и публикация в ветку `gh-pages` |

Для проверки ответов нужен Python с sympy: `python -m venv .venv`, затем `.venv/Scripts/python -m pip install sympy`.

## Как добавить тему

1. `content/<блок>/<тема>/` с файлами `notes.md`, `tricks.md`, `problems.md`. Образец: `content/cp/cp-sum-product`. Имя темы берётся из `src/content/syllabus.ts`.
2. `verify/<блок>/<тема>.py`: `@problem` на каждую задачу (перебор, дроби, sympy), `@simulate` для вероятности и матожидания, `@notes` с проверкой всех примеров конспекта и приёмов.
3. `npm run check`.

Справочник формул лежит в `content/formulas`: формула, расшифровка каждой буквы, пример. Для каждой формулы нужна проверка в `verify/formulas`, а буква без объяснения роняет тест.

Чертежи и числовые прямые пишутся текстом прямо в файлах темы, язык описан в `src/content/fig.ts`. Дизайн-система: `design/DESIGN.md`.
