var e=`=== cp-geometric-1 #6
A real number $x$ is chosen at random between $-3$ and $5$. What is the probability that $x^2 < 4$?

A. $\\dfrac{1}{4}$ // Учтены только числа от 0 до 2. Отрицательные от $-2$ до 0 тоже подходят.
B. $\\dfrac{2}{5}$ // Это доля только среди положительных чисел. Отрезок начинается с $-3$.
*C. $\\dfrac{1}{2}$
D. $\\dfrac{5}{8}$ // Решено только $x < 2$. Число $-2.5$ не подходит: его квадрат больше 4.
E. $\\dfrac{7}{8}$ // Взято $x < 4$ вместо $x^2 < 4$. Извлеки корень.

hint: Реши неравенство $x^2 < 4$. Какой длины подходящий отрезок и какой длины весь?
solution:
$x^2 < 4$ значит $-2 < x < 2$. Длина $4$.

Весь отрезок от $-3$ до $5$ имеет длину $8$.

Вероятность $\\dfrac{4}{8}$, это $\\dfrac{1}{2}$.

=== cp-geometric-2 #9
A dart lands at a random point of a circular target of radius $5$. What is the probability that it lands more than $3$ units from the center?

\`\`\`fig
pt O 0 0 sw
pt P 3 0
pt Q -4 3
circle O 5
circle O 3 accent
seg O P accent
seg O Q
dot O
len O P "3"
text -2.75 3.15 "5"
\`\`\`

A. $\\dfrac{4}{25}$ // Это $\\left(\\dfrac{2}{5}\\right)^2$: площадь кольца не равна площади круга радиуса $5 - 3$.
B. $\\dfrac{9}{25}$ // Это вероятность попасть БЛИЖЕ чем на 3 к центру.
C. $\\dfrac{2}{5}$ // Это отношение длин $5 - 3$ и 5. Точка выбирается по площади, а не по радиусу.
D. $\\dfrac{3}{5}$ // Это отношение радиусов. Нужны площади, и не круга, а кольца.
*E. $\\dfrac{16}{25}$

hint: Подходящая область это кольцо. Как найти его площадь через два круга?
solution:
Площадь мишени $25\\pi$, внутреннего круга $9\\pi$, кольца $25\\pi - 9\\pi = 16\\pi$.

$$\\dfrac{16\\pi}{25\\pi} = \\dfrac{16}{25}$$

Ответ $\\dfrac{16}{25}$.

=== cp-geometric-3 #11
A stick is broken into two pieces at a point chosen at random along its length. What is the probability that the longer piece is at least $3$ times as long as the shorter piece?

A. $\\dfrac{1}{4}$ // Учтён только разлом у одного конца. У другого конца то же самое.
B. $\\dfrac{1}{3}$ // «В 3 раза длиннее» не значит вероятность одна треть. Найди подходящие точки разлома.
*C. $\\dfrac{1}{2}$
D. $\\dfrac{2}{3}$ // Короткий кусок взят до $\\dfrac{1}{3}$ палки. При отношении 1 к 3 частей всего 4.
E. $\\dfrac{3}{4}$ // Это наименьшая длина длинного куска, а не вероятность.

hint: Пусть длина палки 1. Какой самый длинный короткий кусок подходит? У каких концов палки может быть разлом?
solution:
Пусть палка длины 1, короткий кусок $s$. Нужно $1 - s \\ge 3s$, то есть $s \\le \\dfrac{1}{4}$.

Короткий кусок может быть слева или справа, поэтому подходят две зоны по $\\dfrac{1}{4}$ у обоих концов:

$$\\dfrac{1}{4} + \\dfrac{1}{4} = \\dfrac{1}{2}$$

=== cp-geometric-4 #13
A real number $x$ is chosen at random between $0$ and $2$, and a real number $y$ is chosen at random between $0$ and $3$. What is the probability that $x > y$?

*A. $\\dfrac{1}{3}$
B. $\\dfrac{2}{5}$ // Это $\\dfrac{2}{2 + 3}$, доля длин. Нужны площади.
C. $\\dfrac{1}{2}$ // Половина была бы, если бы отрезки у $x$ и $y$ были одинаковые.
D. $\\dfrac{3}{5}$ // Это $\\dfrac{3}{2 + 3}$, доля длин, причём для большего отрезка. Нужны площади.
E. $\\dfrac{2}{3}$ // Это вероятность противоположного: $x < y$.

hint: Нарисуй прямоугольник $2 \\times 3$ и прямую $x = y$. С какой стороны от прямой $x > y$?
solution:
\`\`\`fig
pt O 0 0 sw
pt A 2 0
pt B 2 3
pt C 0 3
pt D 2 2
poly O A B C
poly O A D fill accent
seg O D accent
text 2 -0.35 "2"
text 1 -0.35 "x"
text -0.35 1.5 "y"
text -0.35 3 "3"
text 0.7 1.6 "x = y"
\`\`\`

Точки $(x, y)$ заполняют прямоугольник площади $2 \\cdot 3 = 6$.

Условие $x > y$: треугольник под прямой $x = y$ с катетами 2 и 2, площадь $2$.

Вероятность $\\dfrac{2}{6}$, это $\\dfrac{1}{3}$.

=== cp-geometric-5 #16
Ivy and Jon each arrive at a park at a random time between 3:00 and 4:00, independently of each other. Each waits $20$ minutes and then leaves. What is the probability that they meet?

A. $\\dfrac{1}{9}$ // Это $\\left(\\dfrac{1}{3}\\right)^2$: так считают, если оба пришли в одни определённые 20 минут.
B. $\\dfrac{1}{3}$ // Это $\\dfrac{20}{60}$: такой ответ для одного человека и одного промежутка.
C. $\\dfrac{4}{9}$ // Это вероятность, что они НЕ встретятся.
*D. $\\dfrac{5}{9}$
E. $\\dfrac{2}{3}$ // Учтено ожидание по 20 минут до и после, но забыто, что у краёв часа времени меньше.

hint: Отложи время Айви по горизонтали, Джона по вертикали. Где на квадрате разница больше 20 минут?
solution:
\`\`\`fig
pt O 0 0
pt X 3 0
pt C 3 3
pt Y 0 3
pt a 1 0
pt b 3 2
pt c 2 3
pt d 0 1
poly O X C Y
poly O a b C c d fill accent
text 1.5 1.5 "встреча"
text 1.7 -0.8 "Ivy"
text 1 -0.35 "20"
text 3 -0.35 "60"
text 3.35 1 "40"
text -0.45 1.5 "Jon"
\`\`\`

Квадрат $60 \\times 60$. Встречи нет, если разница времён больше 20 минут: это два угловых треугольника с катетами 40.

Вместе они дают квадрат $40 \\times 40$:

$$P = 1 - \\left(\\dfrac{40}{60}\\right)^2 = 1 - \\dfrac{4}{9} = \\dfrac{5}{9}$$

=== cp-geometric-6 #18
A floor is covered with square tiles of side length $5$. A coin of radius $1$ is tossed so that its center lands at a random point of the floor. What is the probability that the coin lies entirely inside one tile?

\`\`\`fig
pt A 0 0
pt B 5 0
pt C 5 5
pt D 0 5
pt M 2 3.2 -
pt N 3 3.2 -
poly A B C D
circle M 1
seg M N
len M N "1"
dot M
len A B "5" s
\`\`\`

A. $\\dfrac{\\pi}{25}$ // Это отношение площадей монеты и плитки. Важно, куда попал центр, а не сколько места занимает монета.
*B. $\\dfrac{9}{25}$
C. $\\dfrac{3}{5}$ // Это условие только по одному направлению. Нужны и ширина, и высота.
D. $\\dfrac{16}{25}$ // Отступ взят только с одной стороны: $5 - 1$. Стенок у плитки по две на каждое направление.
E. $\\dfrac{4}{5}$ // Отступ взят с одной стороны и только по одному направлению.

hint: Следи за центром монеты. На каком расстоянии от каждой стороны плитки он должен быть?
solution:
\`\`\`fig
pt A 0 0
pt B 5 0
pt C 5 5
pt D 0 5
pt P 1 1
pt Q 4 1
pt R 4 4
pt S 1 4
pt M 1 4 -
poly A B C D
poly P Q R S fill accent
text 2.5 2.5 "3"
circle M 1
dot M
len A B "5" s
\`\`\`

Монета внутри плитки, если её центр не ближе 1 к каждой стороне. Подходящие центры: квадрат со стороной $5 - 1 - 1 = 3$.

$$\\dfrac{3^2}{5^2} = \\dfrac{9}{25}$$

=== cp-geometric-7 #22
Two real numbers $x$ and $y$ are chosen independently at random between $0$ and $1$. What is the probability that $x$, $y$, and $1$ are the side lengths of an obtuse triangle?

A. $\\dfrac{4 - \\pi}{4}$ // Это вероятность остроугольного треугольника: $x^2 + y^2 > 1$.
B. $\\dfrac{1}{4}$ // Тупоугольные и остроугольные треугольники не равновероятны. Найди обе площади.
*C. $\\dfrac{\\pi - 2}{4}$
D. $\\dfrac{1}{2}$ // Это вероятность любого треугольника: $x + y > 1$. Условие «тупоугольный» не использовано.
E. $\\dfrac{\\pi}{4}$ // Не проверено, что треугольник вообще существует: нужно ещё $x + y > 1$.

hint: Самая длинная сторона 1. Запиши два условия: треугольник существует, и угол против стороны 1 тупой.
solution:
\`\`\`fig
pt O 0 0 sw
pt A 3 0
pt B 3 3
pt C 0 3
pt a 2.954 0.521 -
pt b 2.819 1.026 -
pt c 2.598 1.500 -
pt d 2.298 1.928 -
pt e 1.928 2.298 -
pt f 1.500 2.598 -
pt g 1.026 2.819 -
pt h 0.521 2.954 -
poly A a b c d e f g h C fill
poly O A B C
arc O 3 0 90 accent
seg A C accent
text 1.5 -0.35 "x"
text -0.35 1.5 "y"
text 3 -0.35 "1"
text -0.35 3 "1"
\`\`\`

Самая длинная сторона равна 1.

- Треугольник существует: $x + y > 1$, точка выше диагонали.
- Угол против стороны 1 тупой: $x^2 + y^2 < 1$, точка внутри четверти круга.

Область между дугой и диагональю: четверть круга минус треугольник.

$$\\dfrac{\\pi}{4} - \\dfrac{1}{2} = \\dfrac{\\pi - 2}{4}$$

Площадь квадрата 1, поэтому ответ $\\dfrac{\\pi - 2}{4}$.

**Подвох.** Условия два. Если забыть неравенство треугольника, получится вся четверть круга.
`;export{e as default};