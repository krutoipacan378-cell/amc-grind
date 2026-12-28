export type Letter = 'A' | 'B' | 'C' | 'D' | 'E';
export const LETTERS: Letter[] = ['A', 'B', 'C', 'D', 'E'];

export interface Option {
  key: Letter;
  text: string;
  /** Для неверных вариантов: какая ошибка приводит к этому ответу. */
  mistake?: string;
}

export interface Problem {
  id: string;
  /** Условный номер задачи на экзамене, 1..25. */
  level: number;
  /** Тема программы: только у задач пробных экзаменов, у остальных она видна из id. */
  topic?: string;
  /** Условие на английском (markdown + TeX). */
  statement: string;
  figure?: string;
  options: Option[];
  answer: Letter;
  hint: string;
  solution: string;
}

export interface Trick {
  title: string;
  /** По какому признаку в условии узнать приём. */
  when: string;
  body: string;
  example: string;
}

export interface TopicContent {
  notes: string;
  tricks: Trick[];
  problems: Problem[];
}

/** Одна формула справочника: что означает каждая буква и пример с числами. */
export interface Formula {
  id: string;
  title: string;
  tex: string;
  legend: { sym: string; text: string }[];
  example: string;
  figure?: string;
}

export interface FormulaGroup {
  title: string;
  /** Тема программы, где эта формула разбирается. */
  topic: string;
  items: Formula[];
}
