var e=`=== ge-similarity-1 #5
In isosceles triangle $ABC$, $AB = AC$ and $\\angle A = 40^\\circ$. Point $D$ lies on side $AC$ so that $BD = BC$. What is the degree measure of $\\angle ABD$?

\`\`\`fig
pt B 0 0 sw
pt C 4 0 se
pt A 2 5.495 n
pt D 3.064 2.571 e
poly A B C
seg B D accent
tick B D 2
tick B C 2
\`\`\`

*A. $30$
B. $35$ // Это $70 : 2$. Отрезок $BD$ не биссектриса, это ниоткуда не следует.
C. $40$ // Это угол $DBC$, он с другой стороны от $BD$.
D. $55$ // Это $110 : 2$, половина угла $ADB$. Угол $ABD$ не обязан быть его половиной.
E. $70$ // Это весь угол $ABC$.

hint: Найди угол $C$. Какой ещё угол ему равен, если $BD = BC$?
solution:
Углы при основании: $(180 - 40) : 2 = 70$, то есть углы $ABC$ и $C$ по 70°.

Треугольник $BCD$ равнобедренный: угол $BDC$ тоже 70°. Тогда угол $DBC = 180 - 2 \\cdot 70 = 40$ градусов.

Остаётся $70 - 40 = 30$.

=== ge-similarity-2 #8
In triangle $ABC$, points $D$ and $E$ lie on sides $AB$ and $AC$, and $DE$ is parallel to $BC$. If $AD = 4$, $DB = 6$, and $DE = 6$, what is $BC$?

\`\`\`fig
pt B 0 0 sw
pt C 15 0 se
pt A 6.033 7.975 n
pt D 3.62 4.785 -
pt E 9.62 4.785 e
poly A B C
seg D E accent
len A D "4" nw
len D B "6" nw
len D E "6" s
text 2.9 5.4 "D"
\`\`\`

A. $9$ // Это $6 \\cdot \\dfrac{6}{4}$: сравниваются кусок $DB$ и кусок $AD$. У подобных треугольников стороны $AD$ и $AB$.
B. $10$ // Это $4 + 6$, длина стороны $AB$.
C. $12$ // Это $6 + 6$. Длины растут в одинаковое число раз, а не на одинаковую величину.
*D. $15$
E. $24$ // Это $4 \\cdot 6$. Составь пропорцию из сторон двух подобных треугольников.

hint: Треугольники $ADE$ и $ABC$ подобны. Чему равна вся сторона $AB$?
solution:
$DE \\parallel BC$, поэтому треугольники $ADE$ и $ABC$ подобны. $AB = 4 + 6 = 10$.

$$\\dfrac{BC}{DE} = \\dfrac{AB}{AD} = \\dfrac{10}{4}$$

$BC = 6 \\cdot \\dfrac{10}{4} = 15$.

=== ge-similarity-3 #10
A triangle has side lengths $7$, $12$, and $x$, where $x$ is an integer. The perimeter of the triangle is even. How many values of $x$ are possible?

A. $5$ // Выпиши подходящие $x$ подряд и проверь оба конца промежутка.
*B. $6$
C. $7$ // Это число вариантов с нечётным периметром.
D. $12$ // Это $18 - 6$: от 6 до 18 чисел на одно больше. И условие про чётность не использовано.
E. $13$ // Это все треугольники, условие про чётный периметр не использовано.

hint: Между какими числами лежит $x$? Каким должен быть $x$, чтобы $7 + 12 + x$ было чётным?
solution:
Неравенство треугольника: $12 - 7 < x < 12 + 7$, то есть $x$ от 6 до 18.

Периметр $19 + x$ чётный, когда $x$ нечётное: 7, 9, 11, 13, 15, 17.

Всего $6$ значений.

=== ge-similarity-4 #13
A right triangle has legs of length $6$ and $12$. A square is drawn inside the triangle so that one of its vertices is the vertex of the right angle and the opposite vertex lies on the hypotenuse. What is the area of the part of the triangle that lies outside the square?

\`\`\`fig
pt C 0 0
pt A 12 0
pt B 0 6
pt P 4 0
pt Q 4 4
pt R 0 4
poly A B C
poly C P Q R fill accent
len C A "12" s
len C B "6" w
\`\`\`

A. $4$ // Это длина стороны квадрата.
B. $9$ // Это площадь квадрата со стороной 3. Вершина такого квадрата не попадает на гипотенузу.
C. $16$ // Это площадь самого квадрата.
D. $18$ // Это половина треугольника. То, что квадрат занимает половину, ниоткуда не следует.
*E. $20$

hint: Обозначь сторону квадрата $s$. Верхний маленький треугольник подобен всему.
solution:
Пусть сторона квадрата $s$. Над квадратом треугольник с катетами $6 - s$ и $s$, он подобен всему треугольнику с катетами 6 и 12.

$$\\dfrac{6 - s}{s} = \\dfrac{6}{12}$$

$12 - 2s = s$, откуда $s = 4$. Площадь треугольника $\\dfrac{6 \\cdot 12}{2} = 36$, квадрата $16$.

Вне квадрата $36 - 16 = 20$.

=== ge-similarity-5 #15
In trapezoid $ABCD$, bases $AB$ and $CD$ have lengths $4$ and $6$. The diagonals $AC$ and $BD$ meet at $E$. The area of the trapezoid is $50$. What is the area of triangle $ABE$?

\`\`\`fig
pt A 0.5 4 nw
pt B 4.5 4 ne
pt C 6 0 se
pt D 0 0 sw
pt E 2.7 2.4 -
pt e 2.7 2.4 -
poly A B E fill accent
poly A B C D
seg A C
seg B D
len A B "4" n
len D C "6" s
text 3.25 2.3 "E"
\`\`\`

*A. $8$
B. $10$ // Это $50 : 5$, такой ответ при делении площади на $2 + 3$ частей. Площади относятся не как длины.
C. $12$ // Это площадь одного из боковых треугольников, $ADE$ или $BCE$.
D. $18$ // Это площадь треугольника $CDE$ у большего основания.
E. $20$ // Это вся площадь треугольника $ABC$.

hint: Треугольники $ABE$ и $CDE$ подобны. Как относятся $AE$ и $EC$? Вырази все четыре куска через одну часть.
solution:
$\\triangle ABE \\sim \\triangle CDE$ с отношением длин $4 : 6 = 2 : 3$. Площади относятся как $4 : 9$.

У треугольников $ABE$ и $BCE$ общая высота из $B$, поэтому их площади относятся как $AE : EC = 2 : 3$, то есть $4 : 6$. С $ADE$ то же самое.

Куски: $4 + 6 + 9 + 6 = 25$ частей, это 50. Одна часть 2.

Площадь $ABE$ равна $4 \\cdot 2 = 8$.

=== ge-similarity-6 #18
Through a point $P$ inside a triangle, three lines are drawn parallel to the sides of the triangle. They form three smaller triangles with a vertex at $P$, and the areas of these triangles are $4$, $9$, and $16$. What is the area of the original triangle?

\`\`\`fig
pt B 0 0
pt C 9 0
pt A 3.6 6.3
pt P 3.2 2.1
pt a 1.2 2.1
pt b 2 3.5
pt c 7.2 2.1
pt d 4.8 4.9
pt e 2 0
pt f 5 0
poly P a b fill accent
poly P c d fill accent
poly P e f fill accent
poly A B C
text 3.4 0.65 "9"
text 5.07 3.03 "16"
text 2.13 2.57 "4"
\`\`\`

A. $29$ // Это $4 + 9 + 16$. Между маленькими треугольниками остались три параллелограмма.
B. $58$ // Это $2 \\cdot 29$. То, что параллелограммы вместе равны треугольникам, ниоткуда не следует.
*C. $81$
D. $87$ // Это $3 \\cdot 29$. Складывать нужно длины, а не площади.
E. $116$ // Это $4 \\cdot 29$. Складывать нужно длины, а не площади.

hint: Все треугольники подобны. Как относятся их стороны? Перенеси три стороны маленьких треугольников на одну сторону большого.
solution:
Стороны маленьких треугольников параллельны сторонам большого, поэтому все четыре подобны. Отношение длин это корни из площадей: $2 : 3 : 4$.

Возьмём нижнюю сторону большого треугольника. Её средний кусок это сторона треугольника площади 9, а крайние куски равны сторонам двух других: это противоположные стороны параллелограммов.

Значит, вся сторона $2 + 3 + 4 = 9$ таких же частей. Площадь $9^2 = 81$.

=== ge-similarity-7 #21
In triangle $ABC$, $AB = 8$ and $AC = 12$. Point $D$ lies on side $BC$ with $BD = 4$, and $\\angle BAD = \\angle C$. What is the perimeter of triangle $ADC$?

\`\`\`fig
pt B 0 0 sw
pt C 16 0 se
pt A 5.5 5.81 n
pt D 4 0 s
poly A B C
seg A D accent
len A B "8" nw
len A C "12" ne
len B D "4" s
\`\`\`

A. $18$ // Это периметр треугольника $ABD$.
B. $24$ // Это $12 + 12$, стороны $DC$ и $AC$ без третьей стороны.
*C. $30$
D. $32$ // Взято $AD = AB = 8$. Треугольник $ABD$ не равнобедренный.
E. $36$ // Это периметр всего треугольника $ABC$.

hint: Угол $B$ общий у треугольников $BAD$ и $BCA$. Запиши отношение сторон и найди $BC$.
solution:
Угол $B$ общий, угол $BAD$ равен углу $C$, поэтому $\\triangle BAD \\sim \\triangle BCA$.

$$\\dfrac{BA}{BC} = \\dfrac{BD}{BA} = \\dfrac{AD}{CA}$$

$\\dfrac{BD}{BA} = \\dfrac{4}{8} = \\dfrac{1}{2}$. Тогда $BC = 2 \\cdot 8 = 16$ и $AD = \\dfrac{12}{2} = 6$.

$DC = 16 - 4 = 12$. Периметр $6 + 12 + 12 = 30$.
`;export{e as default};