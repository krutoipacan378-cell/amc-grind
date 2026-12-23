var e=`=== ge-trig-1 #8
In right triangle $ABC$, $\\angle C = 90^\\circ$, $AB = 26$, and $\\sin A = \\dfrac{5}{13}$. What is $AC$?

\`\`\`fig
pt C 0 0 sw
pt A 24 0 se
pt B 0 10 nw
poly A B C
right A C B
len A B "26" ne
\`\`\`

A. $5$ // Это число из дроби. Она задаёт отношение сторон, а не сами стороны.
B. $10$ // Это катет $BC$, он лежит напротив угла $A$.
C. $12$ // Это катет треугольника с гипотенузой 13. Здесь гипотенуза другая.
D. $13$ // Это половина гипотенузы.
*E. $24$

hint: Какой катет делят на гипотенузу в синусе угла $A$? Найди сначала его.
solution:
$\\sin A = \\dfrac{BC}{AB}$, поэтому $BC = 26 \\cdot \\dfrac{5}{13} = 10$.

$AC = \\sqrt{26^2 - 10^2} = \\sqrt{576} = 24$.

=== ge-trig-2 #11
Two sides of a triangle have lengths $5$ and $8$, and the angle between them measures $150^\\circ$. What is the area of the triangle?

\`\`\`fig
pt A 0 0
pt B 8 0
pt C -4.33 2.5
poly A B C
angle B A C
text 1.9 0.55 "150°"
len A B "8" s
len A C "5" sw
\`\`\`

*A. $10$
B. $10\\sqrt{3}$ // Вместо синуса взят косинус 30°.
C. $20$ // Это $\\dfrac{5 \\cdot 8}{2}$, площадь при прямом угле. Или забыт множитель $\\dfrac{1}{2}$ из формулы.
D. $20\\sqrt{3}$ // Вместо синуса взят косинус 30°, и забыт множитель $\\dfrac{1}{2}$ из формулы.
E. $40$ // Это $5 \\cdot 8$, произведение сторон.

hint: Чему равен синус 150°? Он такой же, как у угла $180^\\circ - 150^\\circ$.
solution:
$\\sin 150^\\circ = \\sin 30^\\circ = \\dfrac{1}{2}$.

Площадь $\\dfrac{1}{2} \\cdot 5 \\cdot 8 \\cdot \\dfrac{1}{2} = 10$.

=== ge-trig-3 #13
Two sides of a triangle have lengths $3$ and $5$, and the angle between them measures $120^\\circ$. What is the length of the third side?

\`\`\`fig
pt A 0 0
pt B 5 0
pt C -1.5 2.598
poly A B C
angle B A C "120°"
len A B "5" s
len A C "3" sw
\`\`\`

A. $\\sqrt{19}$ // Знак косинуса взят плюсом. У тупого угла он отрицательный.
B. $\\sqrt{34}$ // Это $\\sqrt{3^2 + 5^2}$, третья сторона при прямом угле.
*C. $7$
D. $8$ // Это $3 + 5$. Третья сторона всегда короче суммы двух других.
E. $49$ // Больше суммы двух других сторон. Проверь, что стоит слева в теореме косинусов.

hint: Запиши теорему косинусов. Какой знак у косинуса 120°?
solution:
$\\cos 120^\\circ = -\\dfrac{1}{2}$. Пусть третья сторона $c$:

$$c^2 = 9 + 25 - 2 \\cdot 3 \\cdot 5 \\cdot \\left(-\\dfrac{1}{2}\\right)$$

$c^2 = 34 + 15 = 49$, $c = 7$.

=== ge-trig-4 #15
Triangle $ABC$ is inscribed in a circle. If $BC = 6$ and $\\angle A = 60^\\circ$, what is the radius of the circle?

\`\`\`fig
pt O 0 0 n
pt B -3 -1.732 sw
pt C 3 -1.732 se
pt A 1.3 3.211 n
circle O 3.464 accent
poly A B C
dot O
angle B A C "60°"
len B C "6" s
\`\`\`

*A. $2\\sqrt{3}$
B. $3\\sqrt{2}$ // Это радиус при угле $A = 45^\\circ$.
C. $6$ // Это радиус при угле $A = 30^\\circ$.
D. $4\\sqrt{3}$ // Проверь, чему равно отношение в теореме синусов: радиусу или чему-то ещё.
E. $12$ // Взят синус 30° вместо синуса 60°, и найден диаметр вместо радиуса.

hint: Какая теорема связывает сторону, угол напротив неё и радиус описанной окружности?
solution:
$$2R = \\dfrac{BC}{\\sin A} = 6 : \\dfrac{\\sqrt{3}}{2} = \\dfrac{12}{\\sqrt{3}} = 4\\sqrt{3}$$

$R = 2\\sqrt{3}$.

=== ge-trig-5 #17
In triangle $ABC$, $AB = 5$, $BC = 8$, and $CA = 7$. Point $D$ lies on side $BC$ with $BD = 6$. What is $AD$?

\`\`\`fig
pt B 0 0 sw
pt C 8 0 se
pt A 2.5 4.33 n
pt D 6 0 s
poly A B C
seg A D accent
len A B "5" w
len A C "7" ne
len B D "6" s
\`\`\`

A. $5$ // Взято $AD = AB$. Треугольник $ABD$ не равнобедренный.
*B. $\\sqrt{31}$
C. $6$ // Это среднее сторон 5 и 7. Для отрезка внутри треугольника такого правила нет.
D. $\\sqrt{61}$ // Это $\\sqrt{5^2 + 6^2}$. Угол $B$ не прямой.
E. $\\sqrt{91}$ // Перепутан знак перед $2ab\\cos\\gamma$ в теореме косинусов.

hint: Угол $B$ общий у треугольников $ABC$ и $ABD$. Найди его косинус по трём сторонам.
solution:
В треугольнике $ABC$ сторона напротив $B$ равна 7:

$$\\cos B = \\dfrac{5^2 + 8^2 - 7^2}{2 \\cdot 5 \\cdot 8} = \\dfrac{40}{80} = \\dfrac{1}{2}$$

В треугольнике $ABD$: $AD^2 = 5^2 + 6^2 - 2 \\cdot 5 \\cdot 6 \\cdot \\dfrac{1}{2} = 61 - 30 = 31$.

$AD = \\sqrt{31}$.

=== ge-trig-6 #19
A triangle with angles $45^\\circ$, $60^\\circ$, and $75^\\circ$ is inscribed in a circle of radius $2$. What is the area of the triangle?

A. $\\sqrt{3}$ // Это только один из двух прямоугольных треугольников, на которые делит высота.
B. $3$ // Это только один из двух прямоугольных треугольников, на которые делит высота.
C. $4$ // Это площадь равнобедренного прямоугольного треугольника в этой окружности.
*D. $3 + \\sqrt{3}$
E. $2\\sqrt{6}$ // Угол между сторонами $2\\sqrt{2}$ и $2\\sqrt{3}$ взят прямым. Он равен 75°.

hint: Найди стороны напротив 45° и 60° теоремой синусов. Потом проведи высоту из вершины угла 75°.
solution:
\`\`\`fig
pt A 0 0
pt B 3.864 0
pt C 1.414 2.449
pt H 1.414 0
poly A B C
seg C H accent
right C H B
angle B A C "60°"
angle A B C "45°"
\`\`\`

$2R = 4$. Сторона напротив 45°: $4 \\cdot \\dfrac{\\sqrt{2}}{2} = 2\\sqrt{2}$. Напротив 60°: $4 \\cdot \\dfrac{\\sqrt{3}}{2} = 2\\sqrt{3}$.

Высота из угла 75° делит треугольник на два. На чертеже левая боковая сторона $2\\sqrt{2}$ (напротив 45°), правая $2\\sqrt{3}$ (напротив 60°).

- Слева 30-60-90 с гипотенузой $2\\sqrt{2}$: катеты $\\sqrt{2}$ и $\\sqrt{6}$.
- Справа 45-45-90 с гипотенузой $2\\sqrt{3}$: катеты $\\sqrt{6}$ и $\\sqrt{6}$.

Площадь $\\dfrac{\\sqrt{2} \\cdot \\sqrt{6}}{2} + \\dfrac{\\sqrt{6} \\cdot \\sqrt{6}}{2} = \\sqrt{3} + 3$, это $3 + \\sqrt{3}$.

=== ge-trig-7 #22
Triangle $ABC$ has perimeter $20$, $\\angle A = 60^\\circ$, and $BC = 7$. What is the radius of the circle inscribed in the triangle?

A. $\\dfrac{\\sqrt{3}}{2}$ // Проверь, что значит $p$ в формуле $S = pr$.
*B. $\\sqrt{3}$
C. $2$ // Синус 60° взят равным 1, будто угол $A$ прямой.
D. $2\\sqrt{3}$ // В площади забыт множитель $\\dfrac{1}{2}$.
E. $\\dfrac{7\\sqrt{3}}{3}$ // Это радиус описанной окружности.

hint: Пусть $AB = c$, $AC = b$. Известна сумма $b + c$. Найди $bc$ из теоремы косинусов, а потом площадь.
solution:
$b + c = 20 - 7 = 13$. Теорема косинусов: $49 = b^2 + c^2 - bc$. Так как $b^2 + c^2 = (b + c)^2 - 2bc$:

$$49 = 169 - 3bc, \\quad bc = 40$$

Площадь $S = \\dfrac{1}{2} \\cdot 40 \\cdot \\dfrac{\\sqrt{3}}{2} = 10\\sqrt{3}$.

Половина периметра $p = 10$, и $S = pr$: $r = \\dfrac{10\\sqrt{3}}{10} = \\sqrt{3}$.
`;export{e as default};