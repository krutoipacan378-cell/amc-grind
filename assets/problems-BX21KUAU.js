var e=`=== ge-circles-1 #6
Segment $AB$ is a diameter of a circle with center $O$, and $C$ is a point on the circle such that $\\angle ABC = 35^\\circ$. What is the degree measure of $\\angle AOC$?

\`\`\`fig
pt O 0 0 s
pt A -3 0 w
pt B 3 0 e
pt C -1.026 2.819 n
circle O 3
seg A B
seg B C accent
seg O C accent
dot O
angle A B C "35°"
\`\`\`

A. $35$ // Углы $AOC$ и $ABC$ смотрят на одну дугу, но вершина первого в центре. Они не равны.
B. $55$ // Это угол $BAC$ в прямоугольном треугольнике $ABC$.
*C. $70$
D. $110$ // Это угол $BOC$, с другой стороны от $OC$.
E. $145$ // Это $180 - 35$. Углы $AOC$ и $ABC$ не смежные.

hint: На какую дугу смотрит угол $ABC$? Какой центральный угол смотрит на ту же дугу?
solution:
Угол $ABC$ вписанный, он смотрит на дугу $AC$. Дуга вдвое больше: $2 \\cdot 35 = 70$ градусов.

Центральный угол $AOC$ равен этой дуге, $70$.

=== ge-circles-2 #9
A circle is inscribed in triangle $ABC$ with $AB = 9$, $BC = 11$, and $CA = 12$. The circle touches side $AB$ at $T$. What is $BT$?

\`\`\`fig
pt A 0 0 sw
pt C 12 0 se
pt B 4.333 7.888 n
pt O 5 2.958 -
pt T 2.407 4.382 nw
poly A B C
circle O 2.958 accent
dot T
len B C "11" ne
len A C "12" s
\`\`\`

*A. $4$
B. $\\dfrac{9}{2}$ // Это половина $AB$. Окружность не обязана касаться стороны в середине.
C. $5$ // Это длина $AT$, отрезок от другого конца стороны.
D. $\\dfrac{11}{2}$ // Это половина $BC$. Окружность не обязана касаться стороны в середине.
E. $7$ // Это отрезок касательной из вершины $C$.

hint: Из каждой вершины выходят два равных отрезка касательных. Обозначь $BT = x$ и вырази остальные.
solution:
Пусть $BT = x$. Тогда $AT = 9 - x$. На стороне $BC$ от $B$ тоже отрезок $x$, остаётся $11 - x$ до $C$.

Сторона $CA$ состоит из отрезков касательных из $A$ и из $C$:

$$(9 - x) + (11 - x) = 12$$

$2x = 8$, $x = 4$.

=== ge-circles-3 #11
Quadrilateral $ABCD$ is inscribed in a circle. The degree measures of angles $A$, $B$, and $C$ are in the ratio $2 : 3 : 7$. What is the degree measure of angle $D$?

A. $40$ // Это угол $A$.
B. $60$ // Это угол $B$.
C. $90$ // Углы $B$ и $D$ в сумме дают 180°, но равными они быть не обязаны.
*D. $120$
E. $140$ // Это угол $C$.

hint: Какие два угла из данных противоположные? Чему равна их сумма?
solution:
Пусть углы $A$, $B$, $C$ равны $2x$, $3x$, $7x$. Углы $A$ и $C$ противоположные: $2x + 7x = 180$, $x = 20$.

Угол $B = 60$ градусов. Угол $D$ противоположен ему: $180 - 60 = 120$.

=== ge-circles-4 #13
A circle has center $O$ and radius $6$. Point $P$ is $12$ units from $O$. Lines $PA$ and $PB$ are tangent to the circle at $A$ and $B$. What is the area of the region bounded by segments $PA$, $PB$, and the minor arc $AB$?

\`\`\`fig
pt O 0 0 w
pt P 12 0 e
pt A 3 5.196 n
pt B 3 -5.196 s
circle O 6
seg P A accent
seg P B accent
arc O 6 -60 60 accent
seg O A
seg O B
seg O P dashed
right O A P
right O B P
len O A "6" w
\`\`\`

A. $18\\sqrt{3} - 6\\pi$ // Посчитана не вся область. Сверься с чертежом.
*B. $36\\sqrt{3} - 12\\pi$
C. $12\\pi$ // Это площадь сектора $OAB$, а не области снаружи круга.
D. $36\\sqrt{3} - 6\\pi$ // Из двух треугольников вычтен сектор с углом 60°. Угол $AOB$ больше.
E. $36\\sqrt{3}$ // Это площадь четырёхугольника $OAPB$ вместе с сектором.

hint: Радиус перпендикулярен касательной. Какие углы у треугольника $OAP$ с катетом 6 и гипотенузой 12?
solution:
В треугольнике $OAP$ угол $A$ прямой, катет $OA = 6$ вдвое меньше гипотенузы. Это 30-60-90: угол $AOP = 60^\\circ$, $PA = 6\\sqrt{3}$.

Два таких треугольника: $2 \\cdot \\dfrac{6 \\cdot 6\\sqrt{3}}{2} = 36\\sqrt{3}$.

Угол $AOB = 120^\\circ$, сектор $\\dfrac{120}{360} \\cdot 36\\pi = 12\\pi$.

Область: $36\\sqrt{3} - 12\\pi$.

=== ge-circles-5 #16
From a point $P$ outside a circle, one line meets the circle at $A$ and then at $B$, and another line meets it at $C$ and then at $D$. Angle $BPD$ measures $35^\\circ$, and arc $BD$ that does not contain $A$ measures $110^\\circ$. Segments $AD$ and $BC$ meet at $X$. What is the degree measure of $\\angle BXD$?

\`\`\`fig
pt O 0 0
pt P -6.074 0 w
pt A -2.819 1.026 nw
pt B 1.721 2.457 n
pt C -2.819 -1.026 sw
pt D 1.721 -2.457 s
pt X -1.482 0 e
circle O 3
seg P B
seg P D
seg A D accent
seg B C accent
angle B P D
\`\`\`

A. $20$ // Это половина дуги $AC$, то есть вписанный угол на неё.
B. $40$ // Это дуга $AC$ между прямыми, ближняя к $P$.
C. $55$ // Это половина дуги $BD$, то есть вписанный угол. А точка $X$ не на окружности.
D. $70$ // Это $2 \\cdot 35$, разность двух дуг.
*E. $75$

hint: Угол снаружи круга равен полуразности дуг. Найди дугу $AC$, потом запиши угол внутри круга.
solution:
Снаружи: $35 = \\dfrac{110 - y}{2}$, где $y$ дуга $AC$. Отсюда $y = 110 - 70 = 40$ градусов.

Внутри угол между хордами равен полусумме тех же дуг:

$$\\dfrac{110 + 40}{2} = 75$$

=== ge-circles-6 #18
Two parallel chords of a circle have lengths $10$ and $24$. The chords lie on opposite sides of the center, and the distance between them is $17$. What is the radius of the circle?

\`\`\`fig
pt O 0 0 e
pt A -5 12
pt B 5 12
pt C -12 -5
pt D 12 -5
pt M 0 12
pt N 0 -5
circle O 13
seg A B accent
seg C D accent
seg M N dashed
dot O
len A B "10" s
len C D "24" s
\`\`\`

A. $\\dfrac{17}{2}$ // Это половина расстояния. Хорды разной длины не могут быть одинаково далеки от центра.
B. $12$ // Это половина большей хорды. Она не проходит через центр.
*C. $13$
D. $17$ // Это расстояние между хордами, а не радиус.
E. $\\sqrt{433}$ // Это $\\sqrt{12^2 + 17^2}$. Катетом взято расстояние между хордами, а не от центра до хорды.

hint: Пусть до одной хорды от центра $x$, до другой $17 - x$. Вырази радиус двумя способами.
solution:
Пусть от центра до хорды 24 расстояние $x$, до хорды 10 тогда $17 - x$. Половины хорд 12 и 5.

$$x^2 + 12^2 = (17 - x)^2 + 5^2$$

$144 = 289 - 34x + 25$, $34x = 170$, $x = 5$.

Радиус $\\sqrt{5^2 + 12^2} = 13$.

=== ge-circles-7 #22
Circles of radius $9$ and $4$ are externally tangent, and both are tangent to a line. A third circle lies between them. It is tangent to the line and externally tangent to both circles. What is the radius of the third circle?

\`\`\`fig
pt a -9 0
pt b 16 0
pt P 0 9
pt Q 12 4
pt R 7.2 1.44
seg a b
circle P 9
circle Q 4
circle R 1.44 fill accent
text 0 9 "9"
text 12 4 "4"
\`\`\`

A. $\\dfrac{6}{5}$ // Проверь, что ты обозначил буквой: радиус или что-то другое.
*B. $\\dfrac{36}{25}$
C. $2$ // Это половина радиуса 4. Круг такого размера не касается обоих сразу.
D. $\\dfrac{5}{2}$ // Это $\\dfrac{9 - 4}{2}$. Разность радиусов это катет между центрами, а не диаметр третьего круга.
E. $\\dfrac{36}{13}$ // Это $\\dfrac{9 \\cdot 4}{9 + 4}$. Складывать нужно расстояния вдоль прямой.

hint: Найди расстояние вдоль прямой между точками касания двух кругов радиусов $r$ и $s$. Примени это к каждой паре.
solution:
Пусть круги радиусов $r$ и $s$ касаются друг друга и прямой. Между центрами $r + s$, по вертикали $r - s$. По горизонтали:

$$\\sqrt{(r + s)^2 - (r - s)^2} = 2\\sqrt{rs}$$

Между большими кругами $2\\sqrt{36} = 12$. Пусть у третьего радиус $t$: до первого $2\\sqrt{9t} = 6\\sqrt{t}$, до второго $2\\sqrt{4t} = 4\\sqrt{t}$.

Третий между ними, поэтому $6\\sqrt{t} + 4\\sqrt{t} = 12$, $\\sqrt{t} = \\dfrac{6}{5}$.

$t = \\dfrac{36}{25}$.
`;export{e as default};