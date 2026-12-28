var e=`=== ge-areas-1 #6
A rhombus has perimeter $52$, and one of its diagonals has length $10$. What is the area of the rhombus?

\`\`\`fig
pt A -12 0
pt B 0 5
pt C 12 0
pt D 0 -5
pt O 0 0
poly A B C D
seg A C dashed
seg B D accent
right B O C
text 1.5 -1.7 "10"
\`\`\`

A. $30$ // Это площадь одного из четырёх маленьких треугольников.
B. $60$ // Это $5 \\cdot 12$: взяты половины обеих диагоналей.
C. $65$ // Это $\\dfrac{13 \\cdot 10}{2}$: вместо второй диагонали взята сторона.
*D. $120$
E. $240$ // Это $10 \\cdot 24$. Диагонали это не основание и высота.

hint: Диагонали ромба перпендикулярны и делятся пополам. Найди вторую диагональ через сторону.
solution:
Сторона $52 : 4 = 13$. Половина данной диагонали $5$.

Половина второй диагонали $\\sqrt{13^2 - 5^2} = 12$, вся диагональ $24$.

Площадь $\\dfrac{10 \\cdot 24}{2} = 120$.

=== ge-areas-2 #8
In triangle $ABC$, point $D$ lies on side $BC$ with $BD : DC = 2 : 3$, and $E$ is the midpoint of $AD$. The area of triangle $ABC$ is $60$. What is the area of triangle $BDE$?

\`\`\`fig
pt B 0 0 sw
pt C 10 0 se
pt A 3 6 n
pt D 4 0 s
pt E 3.5 3 e
poly B D E fill
poly A B C
seg A D
seg B E accent
\`\`\`

A. $6$ // Проверь, какую долю $ABD$ отрезает прямая $BE$.
*B. $12$
C. $15$ // Это $60 : 4$: такой ответ был бы, если бы $D$ была серединой $BC$.
D. $18$ // Это площадь треугольника $CDE$ с другой стороны от $AD$.
E. $24$ // Этот треугольник больше, чем $BDE$: в него входит и кусок над $BE$.

hint: Какую долю треугольника $ABC$ занимает $ABD$? Какую долю от него занимает $BDE$?
solution:
У $ABD$ и $ABC$ общая высота из $A$. $BD$ это $\\dfrac{2}{5}$ от $BC$, площадь $ABD$ равна $60 \\cdot \\dfrac{2}{5} = 24$.

$BE$ идёт в середину $AD$ и делит $ABD$ на два равных по площади треугольника.

Площадь $BDE$ равна $24 : 2 = 12$.

=== ge-areas-3 #11
A triangle has side lengths $10$, $17$, and $21$. What is the length of its shortest altitude?

*A. $8$
B. $\\dfrac{42}{5}$ // Это $84 : 10$. Забыт множитель 2 в формуле $h = \\dfrac{2S}{a}$, и сторона выбрана не та.
C. $\\dfrac{168}{17}$ // Это высота к стороне 17. Есть короче.
D. $10$ // Это сторона, а не высота. Треугольник не прямоугольный.
E. $\\dfrac{84}{5}$ // Это высота к стороне 10, она самая длинная.

hint: Найди площадь по трём сторонам. К какой стороне проведена самая короткая высота?
solution:
$p = \\dfrac{10 + 17 + 21}{2} = 24$. Площадь:

$$\\sqrt{24 \\cdot 14 \\cdot 7 \\cdot 3} = \\sqrt{7056} = 84$$

Высота $h = \\dfrac{2S}{a}$ тем короче, чем длиннее сторона $a$. Берём 21:

$\\dfrac{168}{21} = 8$.

=== ge-areas-4 #13
An isosceles triangle has side lengths $10$, $13$, and $13$. What is the radius of the circle inscribed in the triangle?

\`\`\`fig
pt A 0 0
pt B 10 0
pt C 5 12
pt O 5 3.333
pt H 5 0
poly A B C
circle O 3.333 accent
seg O H
dot O
text 5.7 1.7 "r"
len A C "13" w
len A B "10" s
\`\`\`

A. $\\dfrac{5}{3}$ // Проверь, что значит $p$ в формуле $S = pr$.
B. $\\dfrac{30}{13}$ // Это $60 : 26$: сторона 10 не посчитана, и сумма сторон не разделена пополам.
*C. $\\dfrac{10}{3}$
D. $4$ // Это треть высоты $12 : 3$. Так только в равностороннем треугольнике.
E. $5$ // Это половина основания. Такой круг не поместится.

hint: Найди площадь через высоту к стороне 10. Потом приравняй её к $pr$, где $p$ половина периметра.
solution:
Высота к стороне 10 делит её пополам: $\\sqrt{13^2 - 5^2} = 12$. Площадь $\\dfrac{10 \\cdot 12}{2} = 60$.

Половина периметра $p = \\dfrac{10 + 13 + 13}{2} = 18$.

$S = pr$, поэтому $r = \\dfrac{60}{18} = \\dfrac{10}{3}$.

=== ge-areas-5 #15
A circle passes through all three vertices of a triangle with side lengths $5$, $5$, and $6$. What is the radius of the circle?

\`\`\`fig
pt A 0 0
pt B 6 0
pt C 3 4
pt O 3 0.875
circle O 3.125 accent
poly A B C
dot O
len A C "5" nw
len B C "5" ne
len A B "6" s
\`\`\`

A. $\\dfrac{3}{2}$ // Это радиус вписанной окружности, она касается сторон.
B. $2$ // Это половина высоты. Центр не обязан лежать посередине высоты.
C. $\\dfrac{8}{3}$ // Это две трети высоты. Так только в равностороннем треугольнике.
D. $3$ // Это половина стороны 6. Сторона не диаметр: треугольник не прямоугольный.
*E. $\\dfrac{25}{8}$

hint: Найди площадь через высоту к стороне 6. Какая формула связывает площадь, три стороны и радиус описанной окружности?
solution:
Высота к стороне 6: $\\sqrt{5^2 - 3^2} = 4$. Площадь $S = \\dfrac{6 \\cdot 4}{2} = 12$.

$$R = \\dfrac{abc}{4S} = \\dfrac{5 \\cdot 5 \\cdot 6}{4 \\cdot 12} = \\dfrac{150}{48} = \\dfrac{25}{8}$$

=== ge-areas-6 #18
In triangle $ABC$, $D$ is the midpoint of $BC$, and $E$ lies on $AC$ with $AE : EC = 1 : 2$. Segments $AD$ and $BE$ meet at $P$. The area of triangle $ABC$ is $60$. What is the area of quadrilateral $PDCE$?

\`\`\`fig
pt B 0 0 sw
pt C 10 0 se
pt A 3 6 n
pt D 5 0 s
pt E 5.333 4 ne
pt P 4 3 w
poly P D C E fill
poly A B C
seg A D accent
seg B E accent
\`\`\`

A. $10$ // Это только треугольник $PEC$, часть четырёхугольника.
B. $15$ // Это только треугольник $PDC$, часть четырёхугольника.
C. $20$ // Это площадь треугольника $ABE$.
*D. $25$
E. $30$ // Это весь треугольник $ADC$. Он выходит за $BE$.

hint: Проведи $PC$. Обозначь площадь $AEP$ буквой $x$, площадь $BDP$ буквой $y$ и вырази остальные куски.
solution:
Проведём $PC$. Пусть площадь $AEP$ равна $x$, тогда $PEC$ равна $2x$, потому что $EC = 2 \\cdot AE$. Пусть площадь $BDP$ равна $y$, тогда $PDC$ тоже $y$.

- Треугольник $ADC$, половина всего: $x + 2x + y = 30$.
- Треугольник $BEC$, две трети всего: $2x + 2y = 40$.

Из второго $x + y = 20$. Вычитаем из первого: $2x = 10$, $x = 5$, $y = 15$.

Четырёхугольник $PDCE$: $2x + y = 10 + 15 = 25$.

=== ge-areas-7 #22
Parallelogram $ABCD$ has area $84$. Point $E$ is the midpoint of $BC$, and point $F$ lies on $CD$ with $CF = \\dfrac{1}{3} CD$. Segments $AE$ and $BF$ meet at $P$. What is the area of quadrilateral $PECF$?

\`\`\`fig
pt A 0 0 sw
pt B 8 0 se
pt C 10 6 ne
pt D 2 6 nw
pt E 9 3 e
pt F 7.333 6 n
pt P 7.714 2.571 nw
poly P E C F fill
poly A B C D
seg A E accent
seg B F accent
\`\`\`

A. $3$ // Это площадь треугольника $BEP$.
*B. $11$
C. $14$ // Это весь треугольник $BCF$.
D. $18$ // Это площадь треугольника $ABP$.
E. $21$ // Это площадь треугольника $ABE$.

hint: Продли $AE$ до прямой $DC$, получится точка $G$. Чему равно $CG$? В каком отношении $P$ делит $BF$?
solution:
\`\`\`fig
pt A 0 0 sw
pt B 8 0 se
pt C 10 6 n
pt D 2 6 nw
pt E 9 3 se
pt F 7.333 6 n
pt P 7.714 2.571 -
pt G 18 6 ne
poly A B C D
seg A G accent
seg B F accent
seg C G dashed
text 6.6 3.4 "P"
\`\`\`

Продлим $AE$ до прямой $DC$, точка $G$. Треугольники $ABE$ и $GCE$ равны: $BE = CE$ и углы равны. Значит, $CG = AB$.

Пусть $AB = 3$ части. Тогда $CF = 1$, $CG = 3$, $FG = 4$. Треугольники $ABP$ и $GFP$ подобны: $BP : PF = 3 : 4$, и $BP = \\dfrac{3}{7} BF$.

Треугольник $BCF$: основание $\\dfrac{1}{3}$ от $CD$ и та же высота, площадь $\\dfrac{1}{2} \\cdot \\dfrac{1}{3} \\cdot 84 = 14$.

Треугольник $BEP$: берём $\\dfrac{1}{2}$ стороны $BC$ и $\\dfrac{3}{7}$ стороны $BF$: $14 \\cdot \\dfrac{1}{2} \\cdot \\dfrac{3}{7} = 3$.

Четырёхугольник $PECF$: $14 - 3 = 11$.
`;export{e as default};