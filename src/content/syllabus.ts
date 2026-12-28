export type BlockId = 'cp' | 'nt' | 'al' | 'ge';

export interface TopicMeta {
  slug: string;
  ru: string;
  en: string;
  /** Не входит в программу AMC 10, в готовность не засчитывается. */
  optional?: boolean;
}

export interface BlockMeta {
  id: BlockId;
  ru: string;
  en: string;
  topics: TopicMeta[];
}

export const BLOCKS: BlockMeta[] = [
  {
    id: 'cp',
    ru: 'Комбинаторика и вероятность',
    en: 'Counting & Probability',
    topics: [
      { slug: 'cp-sum-product', ru: 'Правила суммы и произведения', en: 'Sum & Product Rules' },
      { slug: 'cp-permutations', ru: 'Перестановки', en: 'Permutations' },
      { slug: 'cp-combinations', ru: 'Сочетания', en: 'Combinations' },
      { slug: 'cp-complement', ru: 'Дополнение', en: 'Complementary Counting' },
      { slug: 'cp-casework', ru: 'Разбор случаев', en: 'Casework' },
      { slug: 'cp-inclusion-exclusion', ru: 'Включения-исключения', en: 'Inclusion–Exclusion' },
      { slug: 'cp-stars-bars', ru: 'Звёзды и черточки', en: 'Stars and Bars' },
      { slug: 'cp-binomial', ru: 'Бином и треугольник Паскаля', en: 'Binomial Theorem & Pascal' },
      { slug: 'cp-recursion', ru: 'Рекурсия', en: 'Recursion' },
      { slug: 'cp-probability', ru: 'Вероятность', en: 'Probability' },
      { slug: 'cp-expected-value', ru: 'Матожидание', en: 'Expected Value' },
      { slug: 'cp-geometric', ru: 'Геометрическая вероятность', en: 'Geometric Probability' },
    ],
  },
  {
    id: 'nt',
    ru: 'Теория чисел',
    en: 'Number Theory',
    topics: [
      { slug: 'nt-divisibility', ru: 'Признаки делимости', en: 'Divisibility Rules' },
      { slug: 'nt-primes', ru: 'Простые числа и разложение', en: 'Primes & Factorization' },
      { slug: 'nt-divisors', ru: 'Число и сумма делителей', en: 'Number & Sum of Divisors' },
      { slug: 'nt-gcd-lcm', ru: 'НОД и НОК', en: 'GCD & LCM' },
      { slug: 'nt-modular', ru: 'Остатки и сравнения по модулю', en: 'Modular Arithmetic' },
      { slug: 'nt-last-digits', ru: 'Последние цифры', en: 'Last Digits' },
      { slug: 'nt-bases', ru: 'Системы счисления', en: 'Number Bases' },
      { slug: 'nt-digit-sums', ru: 'Суммы цифр', en: 'Digit Sums' },
      { slug: 'nt-diophantine', ru: 'Диофантовы уравнения', en: 'Diophantine Equations' },
    ],
  },
  {
    id: 'al',
    ru: 'Алгебра',
    en: 'Algebra',
    topics: [
      { slug: 'al-linear', ru: 'Линейные уравнения и системы', en: 'Linear Equations & Systems' },
      { slug: 'al-rates', ru: 'Движение и работа', en: 'Rates & Work' },
      { slug: 'al-percent', ru: 'Проценты и смеси', en: 'Percent & Mixtures' },
      { slug: 'al-quadratics', ru: 'Квадратные уравнения и Виет', en: 'Quadratics & Vieta' },
      { slug: 'al-absolute', ru: 'Модуль', en: 'Absolute Value' },
      { slug: 'al-inequalities', ru: 'Неравенства и AM-GM', en: 'Inequalities & AM-GM' },
      { slug: 'al-exponents', ru: 'Степени', en: 'Exponents' },
      { slug: 'al-functions', ru: 'Функции', en: 'Functions' },
      { slug: 'al-sequences', ru: 'Прогрессии', en: 'Arithmetic & Geometric Sequences' },
      { slug: 'al-floor', ru: 'Целая часть', en: 'Floor Function' },
      { slug: 'al-logarithms', ru: 'Логарифмы', en: 'Logarithms', optional: true },
    ],
  },
  {
    id: 'ge',
    ru: 'Геометрия',
    en: 'Geometry',
    topics: [
      { slug: 'ge-similarity', ru: 'Подобие', en: 'Similarity' },
      { slug: 'ge-pythagoras', ru: 'Пифагор и особые треугольники', en: 'Pythagoras & Special Right Triangles' },
      { slug: 'ge-areas', ru: 'Методы площадей', en: 'Area Methods' },
      { slug: 'ge-bisector', ru: 'Теорема о биссектрисе', en: 'Angle Bisector Theorem' },
      { slug: 'ge-circles', ru: 'Углы и касательные в окружности', en: 'Circles: Angles & Tangents' },
      { slug: 'ge-power', ru: 'Степень точки', en: 'Power of a Point' },
      { slug: 'ge-polygons', ru: 'Многоугольники', en: 'Polygons' },
      { slug: 'ge-coordinates', ru: 'Координаты и shoelace', en: 'Coordinate Geometry & Shoelace' },
      { slug: 'ge-volumes', ru: 'Объёмы', en: 'Volumes' },
      { slug: 'ge-surfaces', ru: 'Поверхности и сечения', en: 'Surface Area & Cross-Sections' },
      { slug: 'ge-trig', ru: 'Тригонометрия в треугольнике', en: 'Trigonometry in Triangles', optional: true },
    ],
  },
];

export const TOPICS = BLOCKS.flatMap((b) => b.topics.map((t) => ({ ...t, block: b.id })));
export const topicBySlug = (slug: string) => TOPICS.find((t) => t.slug === slug);

/** Готовые варианты пробного экзамена из content/mock: эти задачи в темах не встречаются. */
export const MOCKS = ['mock-1', 'mock-2', 'mock-3'];

/** Разделы справочника формул, файлы лежат в content/formulas. */
export const FORMULA_SECTIONS: { id: string; ru: string; block: BlockId }[] = [
  { id: 'counting', ru: 'Комбинаторика', block: 'cp' },
  { id: 'probability', ru: 'Вероятность', block: 'cp' },
  { id: 'nt', ru: 'Теория чисел', block: 'nt' },
  { id: 'al', ru: 'Алгебра', block: 'al' },
  { id: 'ge', ru: 'Геометрия', block: 'ge' },
];
