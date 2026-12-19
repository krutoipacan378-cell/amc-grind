import { LETTERS, type Letter, type Option, type Problem, type Trick } from './types.ts';

const norm = (s: string) => s.replace(/\r\n/g, '\n');

/** Делит файл на секции, начинающиеся строкой «=== заголовок». */
function sections(src: string): { head: string; body: string }[] {
  return norm(src)
    .split(/^===\s+/m)
    .slice(1)
    .map((chunk) => {
      const nl = chunk.indexOf('\n');
      return { head: chunk.slice(0, nl).trim(), body: chunk.slice(nl + 1).trim() };
    });
}

export function parseProblems(src: string): Problem[] {
  return sections(src).map(({ head, body }) => {
    const m = /^([a-z0-9-]+)\s+#(\d+)$/.exec(head);
    if (!m) throw new Error(`Неверный заголовок задачи: «${head}»`);
    const id = m[1]!;
    const level = Number(m[2]);
    const fail = (msg: string): never => {
      throw new Error(`${id}: ${msg}`);
    };
    if (level < 1 || level > 25) fail('номер вне 1..25');

    const optStart = body.search(/^\*?A\.\s/m);
    const hintStart = body.search(/^hint:/m);
    const solStart = body.search(/^solution:/m);
    if (optStart < 0 || hintStart < optStart || solStart < hintStart) {
      fail('нужен порядок: условие, A–E, hint:, solution:');
    }

    let statement = body.slice(0, optStart).trim();
    let figure: string | undefined;
    const fig = /```fig\n([\s\S]*?)```/.exec(statement);
    if (fig) {
      figure = fig[1]!.trim();
      statement = statement.replace(fig[0], '').trim();
    }

    const options: Option[] = [];
    let answer: Letter | undefined;
    for (const line of body.slice(optStart, hintStart).trim().split('\n')) {
      if (!line.trim()) continue;
      const o = /^(\*?)([A-E])\.\s+(.*)$/.exec(line.trim());
      if (!o) {
        fail(`не разобран вариант «${line}»`);
        continue;
      }
      const key = o[2] as Letter;
      const [text, mistake] = o[3]!.split(/\s+\/\/\s+/);
      if (o[1]) {
        if (answer) fail('два верных варианта');
        answer = key;
        options.push({ key, text: text! });
      } else {
        if (!mistake) fail(`у варианта ${key} нет объяснения ошибки`);
        options.push({ key, text: text!, mistake: mistake! });
      }
    }
    if (options.map((o) => o.key).join('') !== LETTERS.join('')) fail('нужны варианты A–E по порядку');
    if (!answer) fail('не отмечен верный вариант (*)');

    const hint = body.slice(hintStart + 5, solStart).trim();
    const solution = body.slice(solStart + 9).trim();
    if (!statement || !hint || !solution) fail('пустое условие, подсказка или решение');
    return { id, level, statement, figure, options, answer: answer!, hint, solution };
  });
}

export function parseTricks(src: string): Trick[] {
  return sections(src).map(({ head, body }) => {
    const m = /^Когда:\s*(.+)\n([\s\S]+?)\nПример:\s*([\s\S]+)$/.exec(body);
    if (!m) throw new Error(`Приём «${head}»: нужен порядок «Когда:», текст, «Пример:»`);
    return { title: head, when: m[1]!.trim(), body: m[2]!.trim(), example: m[3]!.trim() };
  });
}
