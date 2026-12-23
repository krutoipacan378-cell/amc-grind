var e=`=== ge-power-1 #7
Chords $AB$ and $CD$ of a circle intersect at $P$. If $AP = 4$, $PB = 9$, and $CP = 3$, what is $CD$?

\`\`\`fig
pt O 2.5 -5.7
pt P 0 0 -
pt A -4 0 w
pt B 9 0 e
pt C 1.026 2.819 n
pt D -4.104 -11.276 s
circle O 8.645
seg A B accent
seg C D accent
dot P
text -0.9 0.9 "P"
len P A "4" s
len P B "9" s
len P C "3" e
\`\`\`

A. $\\dfrac{27}{4}$ // Это $\\dfrac{3 \\cdot 9}{4}$. Перемножаются две части одной хорды, а не части разных.
B. $12$ // Это длина $PD$, а просят всю хорду $CD$.
C. $13$ // Это длина $AB$. Хорды через одну точку не обязаны быть равны.
*D. $15$
E. $36$ // Это $4 \\cdot 9$, произведение частей, а не длина.

hint: Произведение частей у обеих хорд одно и то же. Из каких частей состоит $CD$?
solution:
$CP \\cdot PD = AP \\cdot PB = 4 \\cdot 9 = 36$, поэтому $PD = \\dfrac{36}{3} = 12$.

$CD = 3 + 12 = 15$.

=== ge-power-2 #9
From a point $P$ outside a circle, a tangent segment $PT$ of length $12$ is drawn. Another line through $P$ meets the circle at $A$ and then at $B$, with $PA = 8$. What is $AB$?

\`\`\`fig
pt O 13 4
pt P 0 0 w
pt A 8 0 s
pt B 18 0 se
pt T 8.457 8.513 nw
circle O 6.403
seg P B accent
seg P T accent
len P T "12" nw
len P A "8" s
\`\`\`

*A. $10$
B. $12$ // Взято $AB = PT$. Отрезок секущей внутри круга не связан с касательной равенством.
C. $18$ // Это расстояние от $P$ до дальней точки $B$.
D. $20$ // Это $8 + 12$. В теореме стоят произведения, а не суммы.
E. $26$ // Это $18 + 8$: отрезок $PA$ прибавлен к $PB$, хотя он уже лежит внутри $PB$.

hint: Запиши равенство для касательной и секущей. Какая длина там стоит рядом с $PA$?
solution:
$PT^2 = PA \\cdot PB$: $144 = 8 \\cdot PB$, $PB = 18$.

$AB = PB - PA = 18 - 8 = 10$.

=== ge-power-3 #12
Point $P$ lies inside a circle of radius $7$ at distance $5$ from the center. A chord through $P$ is divided by $P$ into two segments whose lengths are in the ratio $2 : 3$. What is the length of the chord?

\`\`\`fig
pt O 0 0 n
pt A -5 -4.899 sw
pt B 5 -4.899 se
pt P -1 -4.899 s
circle O 7
seg A B accent
seg O P
dot O
dot P
len O P "5" w
\`\`\`

A. $2$ // Это длина одной части в отношении $2 : 3$.
B. $4$ // Это только меньший отрезок хорды.
C. $6$ // Это только больший отрезок хорды.
D. $4\\sqrt{6}$ // Это кратчайшая хорда через $P$. Она делится пополам, а не в отношении $2 : 3$.
*E. $10$

hint: Проведи через $P$ диаметр. На какие части точка $P$ делит его? Чему равно их произведение?
solution:
Диаметр через $P$ делится на части $7 - 5 = 2$ и $7 + 5 = 12$, произведение $24$.

Части хорды $2k$ и $3k$: $2k \\cdot 3k = 24$, $k^2 = 4$, $k = 2$.

Хорда $2k + 3k = 5k = 10$.

=== ge-power-4 #14
The arch of a bridge is an arc of a circle. The two ends of the arch are $16$ meters apart, and the highest point of the arch is $4$ meters above the line through its ends. What is the radius of the circle, in meters?

\`\`\`fig
pt O 0 -6 -
pt A -8 0 -
pt B 8 0 -
pt M 0 0 -
pt T 0 4 -
arc O 10 36.87 143.13 accent
seg A B
seg M T
right T M B
len A B "16" s
len M T "4" e
\`\`\`

A. $8$ // Это половина расстояния между концами. Такой радиус был бы у полукруга, а его высота 8.
*B. $10$
C. $12$ // Это $8 + 4$. Половина хорды и высота перпендикулярны, складывать их нельзя.
D. $16$ // Это остаток диаметра под хордой.
E. $20$ // Перечитай, что просят: этот отрезок проходит через весь круг.

hint: Продли отрезок высоты вниз до полного диаметра. Какие две хорды пересекаются в середине линии между концами?
solution:
Середина хорды делит её на 8 и 8. Диаметр через ту же точку делится на 4 и $x$.

$$4x = 8 \\cdot 8, \\quad x = 16$$

Диаметр $4 + 16 = 20$, радиус $10$.

=== ge-power-5 #17
From a point $P$ outside a circle, one line meets the circle at $A$ and then at $B$, and another line meets it at $C$ and then at $D$. If $PA = 4$, $AB = 14$, and $PC = CD$, what is $CD$?

\`\`\`fig
pt O 11 0.893
pt P 0 0 w
pt A 4 0 -
pt B 18 0 e
pt C 4.596 3.857 -
pt D 9.193 7.713 n
circle O 7.057
seg P B accent
seg P D accent
text 5.2 -1.1 "A"
text 3.7 4.7 "C"
tick P C 2
tick C D 2
len P A "4" s
len A B "14" s
\`\`\`

A. $4$ // Взято $PC = PA$. Точка $P$ не обязана быть одинаково далека от $A$ и $C$.
B. $2\\sqrt{7}$ // Взято $2x^2 = 4 \\cdot 14$. Вторая длина на секущей считается от $P$, а не от $A$.
*C. $6$
D. $6\\sqrt{2}$ // Взято $x^2 = 72$. Так находят касательную, а здесь $PD$ не равно $PC$.
E. $12$ // Это расстояние от $P$, а просят отрезок внутри круга.

hint: Пусть $PC = CD = x$. Чему тогда равно $PD$? А чему равно $PB$?
solution:
Пусть $PC = CD = x$, тогда $PD = 2x$. На первой прямой $PB = 4 + 14 = 18$.

$$x \\cdot 2x = 4 \\cdot 18$$

$x^2 = 36$, $CD = 6$.

=== ge-power-6 #19
Square $ABCD$ has side length $8$. A circle passes through $A$ and $B$ and is tangent to side $CD$. What is the radius of the circle?

\`\`\`fig
pt A 0 0 sw
pt B 8 0 se
pt C 8 8 ne
pt D 0 8 nw
pt O 4 3
poly A B C D
circle O 5 accent
len B C "8" w
\`\`\`

*A. $5$
B. $\\dfrac{16}{3}$ // Это две трети стороны. Центр лежит не на такой высоте.
C. $4\\sqrt{2}$ // Это радиус окружности через все четыре вершины. Она не касается стороны.
D. $8$ // Это сторона квадрата. От $AB$ до $CD$ помещается не радиус, а больше радиуса.
E. $10$ // Окружность с таким радиусом слишком велика. Проверь, какой отрезок ты нашёл.

hint: Проведи через точку касания $M$ диаметр. На каком расстоянии от $M$ он пересекает хорду $AB$?
solution:
Окружность симметрична относительно прямой через середину $AB$, поэтому касание в середине $M$ стороны $CD$. Диаметр из $M$ перпендикулярен $CD$ и проходит через середину $AB$.

Хорда $AB$ делится на 4 и 4, диаметр на 8 и $x$:

$$8x = 4 \\cdot 4, \\quad x = 2$$

Диаметр $8 + 2 = 10$, радиус $5$.

=== ge-power-7 #22
In triangle $ABC$, $AB = 11$ and $AC = 16$. The circle with center $A$ and radius $AB$ meets side $BC$ at $B$ and at another point $X$. Both $BX$ and $CX$ are integers. What is $BC$?

\`\`\`fig
pt B 0 0 sw
pt C 15 0 se
pt A 3 10.583 n
pt X 6 0 s
poly A B C
arc A 11 215 335 accent
seg A X dashed
dot X
len A B "11" w
len A C "16" ne
\`\`\`

A. $5$ // Это $16 - 11$, расстояние от $C$ до окружности по прямой $AC$. Оно меньше $CX$.
B. $6$ // Это длина $BX$.
C. $9$ // Это длина $CX$.
*D. $15$
E. $27$ // Произведение подходит, но $11 + 16 = 27$, и треугольника с такой стороной нет.

hint: Найди произведение $CX \\cdot CB$: проведи из $C$ прямую через центр $A$. Какие целые множители допускает неравенство треугольника?
solution:
Прямая $CA$ пересекает окружность на расстояниях $16 - 11 = 5$ и $16 + 11 = 27$ от $C$.

$$CX \\cdot CB = 5 \\cdot 27 = 135$$

Обе длины целые, $CX < CB$. Разложения: $1 \\cdot 135$, $3 \\cdot 45$, $5 \\cdot 27$, $9 \\cdot 15$.

Неравенство треугольника: $BC < 11 + 16 = 27$. Остаётся $BC = 15$, $CX = 9$.
`;export{e as default};