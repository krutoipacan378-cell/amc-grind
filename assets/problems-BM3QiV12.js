var e=`=== ge-volumes-1 #7
Three faces of a rectangular box that share a common vertex have areas $6$, $10$, and $15$. What is the volume of the box?

\`\`\`fig
# 3d
pt A 0 0
pt B 5 0
pt C 5 3
pt D 0 3
pt b 6.2 1
pt c 6.2 4
pt d 1.2 4
pt a 1.2 1
poly A B C D fill
seg B b
seg b c
seg C c
seg c d
seg d D
seg A a dashed
seg a b dashed
seg a d dashed
text 2.3 1.5 "15"
text 3.1 3.5 "10"
text 5.6 2 "6"
\`\`\`

*A. $30$
B. $31$ // Это $6 + 10 + 15$. Сумма площадей не объём.
C. $62$ // Это площадь всей поверхности, все шесть граней.
D. $450$ // Это половина произведения площадей. В этом произведении каждое ребро стоит дважды.
E. $900$ // Это $6 \\cdot 10 \\cdot 15$. В этом произведении каждое ребро стоит дважды.

hint: Обозначь рёбра $a$, $b$, $c$. Что получится, если перемножить три площади?
solution:
Пусть рёбра $a$, $b$, $c$: $ab = 6$, $ac = 10$, $bc = 15$.

$$(ab)(ac)(bc) = (abc)^2 = 6 \\cdot 10 \\cdot 15 = 900$$

Объём $abc = \\sqrt{900} = 30$. Рёбра 2, 3, 5.

=== ge-volumes-2 #9
A cylindrical glass with radius $3$ is filled with water to a height of $16$. All of the water is poured into an empty cylindrical glass with radius $4$. What is the height of the water in the second glass?

A. $\\dfrac{27}{4}$ // Это $16 \\cdot \\left(\\dfrac{3}{4}\\right)^3$. Высота в объём цилиндра входит отдельно, меняется только основание.
*B. $9$
C. $12$ // Это $16 \\cdot \\dfrac{3}{4}$. Площадь основания меняется не как радиус.
D. $16$ // Второй стакан шире, та же вода встанет ниже.
E. $\\dfrac{64}{3}$ // Это $16 \\cdot \\dfrac{4}{3}$. Стакан шире, значит, уровень должен быть ниже, а не выше.

hint: Объём воды не меняется. Запиши его через радиус и высоту для обоих стаканов.
solution:
Объём воды $\\pi \\cdot 3^2 \\cdot 16 = 144\\pi$.

Во втором стакане $\\pi \\cdot 4^2 \\cdot h = 144\\pi$, $16h = 144$.

$h = 9$.

=== ge-volumes-3 #11
All eight vertices of a cube lie on a sphere of radius $3$. What is the volume of the cube?

A. $3\\sqrt{3}$ // Диагональю куба взят радиус. Диагональ проходит через центр шара.
B. $27$ // Взято ребро 3, как радиус. Ребро куба не равно радиусу.
*C. $24\\sqrt{3}$
D. $54\\sqrt{2}$ // Диаметром взята диагональ грани. Противоположные точки шара это самые далёкие вершины куба.
E. $216$ // Взято ребро 6, как диаметр. Такой куб не поместится в шар.

hint: Какой отрезок в кубе равен диаметру шара?
solution:
Самые далёкие вершины куба лежат на концах диаметра. Диагональ куба с ребром $a$ равна $a\\sqrt{3}$:

$$a\\sqrt{3} = 6, \\quad a = \\dfrac{6}{\\sqrt{3}} = 2\\sqrt{3}$$

Объём $(2\\sqrt{3})^3 = 8 \\cdot 3\\sqrt{3} = 24\\sqrt{3}$.

=== ge-volumes-4 #14
A paper cup in the shape of a cone with its point at the bottom is full of water. Lena drinks until the depth of the water is $\\dfrac{2}{3}$ of the original depth. What fraction of the water has she drunk?

\`\`\`fig
# 3d
pt O 0 6
pt T 0 0
pt L -3 6
pt R 3 6
pt W 0 4
pt l -2 4
pt r 2 4
poly T l r fill
ellipse O 3 0.6
ellipse W 2 0.4 fill accent
seg L T
seg R T
\`\`\`

A. $\\dfrac{8}{27}$ // Перечитай вопрос: про какую часть воды спрашивают?
B. $\\dfrac{1}{3}$ // Это изменение глубины. Чашка вверху шире, поэтому там больше воды.
C. $\\dfrac{5}{9}$ // Это $1 - \\left(\\dfrac{2}{3}\\right)^2$. Так меняются площади, а не объёмы.
D. $\\dfrac{2}{3}$ // Это отношение глубин, а не доля объёма.
*E. $\\dfrac{19}{27}$

hint: Оставшаяся вода это маленький конус, подобный всей чашке. Во сколько раз меньше его объём?
solution:
Вода после питья это конус, подобный полному, с отношением длин $\\dfrac{2}{3}$.

Его объём это $\\left(\\dfrac{2}{3}\\right)^3 = \\dfrac{8}{27}$ от полного.

Выпито $1 - \\dfrac{8}{27} = \\dfrac{19}{27}$.

=== ge-volumes-5 #16
Each corner of a cube with edge length $6$ is cut off by a plane that passes through the midpoints of the three edges meeting at that corner. What is the volume of the solid that remains?

\`\`\`fig
# 3d
pt A 0 0
pt B 6 0
pt C 6 6
pt D 0 6
pt b 8 1.8
pt c 8 7.8
pt d 2 7.8
pt m 3 6
pt n 0 3
pt p 1 6.9
pt q 6 3
pt s 7 6.9
pt t 3 0
pt u 7 0.9
pt v 8 4.8
pt w 5 7.8
poly A B C D dashed
seg B b dashed
seg b c dashed
seg C c dashed
seg c d dashed
seg d D dashed
poly m n t q fill accent
poly m p w s fill accent
poly q u v s fill accent
seg n p accent
seg t u accent
seg w v dashed
len A B "6" s
\`\`\`

A. $36$ // Это объём не того, что осталось.
B. $108$ // Уголок посчитан как $\\dfrac{3 \\cdot 3}{2} \\cdot 3$. Уголок это пирамида, а не призма.
*C. $180$
D. $198$ // Срезаны только 4 уголка. У куба вершин больше.
E. $\\dfrac{423}{2}$ // Срезан только один уголок.

hint: Уголок это пирамида с тремя перпендикулярными рёбрами. Какой они длины? Сколько уголков у куба?
solution:
У одного уголка три перпендикулярных ребра по 3. Основание это прямоугольный треугольник с катетами 3 и 3, высота 3:

$$\\dfrac{1}{3} \\cdot \\dfrac{3 \\cdot 3}{2} \\cdot 3 = \\dfrac{9}{2}$$

Уголков 8: $8 \\cdot \\dfrac{9}{2} = 36$. Объём куба $6^3 = 216$.

Осталось $216 - 36 = 180$.

=== ge-volumes-6 #18
A cone has height $8$ and base radius $6$. A sphere inside the cone is tangent to the base and to the side of the cone all the way around. What is the ratio of the volume of the sphere to the volume of the cone?

\`\`\`fig
# 3d
pt O 0 0
pt T 0 8
pt L -6 0
pt R 6 0
pt K 0 3
ellipse O 6 1.1
circle K 3 fill accent
seg L T
seg R T
seg O R dashed
seg O T dashed
dot K
text 3 -0.45 "6"
text -0.5 6.8 "8"
\`\`\`

A. $\\dfrac{1}{8}$ // Проверь формулу объёма конуса.
B. $\\dfrac{64}{243}$ // Радиус шара взят как треть высоты. Так только для равностороннего треугольника в разрезе.
C. $\\dfrac{9}{32}$ // В объёме шара забыт множитель $\\dfrac{4}{3}$.
*D. $\\dfrac{3}{8}$
E. $\\dfrac{8}{9}$ // Радиус шара взят как половина высоты. Такой шар не поместится.

hint: Разрежь конус пополам через ось. Какой треугольник получится, и что в нём шар?
solution:
\`\`\`fig
pt L -6 0
pt R 6 0
pt T 0 8
pt K 0 3
poly L R T
circle K 3 accent
dot K
len R T "10" ne
len L R "12" s
\`\`\`

В разрезе через ось треугольник с основанием 12 и высотой 8. Боковая сторона $\\sqrt{6^2 + 8^2} = 10$. Шар даёт вписанную окружность.

Площадь $\\dfrac{12 \\cdot 8}{2} = 48$, половина периметра $\\dfrac{12 + 10 + 10}{2} = 16$, радиус $r = \\dfrac{48}{16} = 3$.

Шар $\\dfrac{4}{3} \\pi \\cdot 27 = 36\\pi$, конус $\\dfrac{1}{3} \\cdot 36\\pi \\cdot 8 = 96\\pi$.

Отношение $\\dfrac{36}{96} = \\dfrac{3}{8}$.

=== ge-volumes-7 #22
Pyramid $SABCD$ has square base $ABCD$ and volume $96$. Points $M$ and $N$ are the midpoints of $SC$ and $SD$. The plane through $A$, $B$, $M$, and $N$ cuts the pyramid into two pieces. What is the volume of the piece that contains $S$?

\`\`\`fig
# 3d
pt A 0 0 sw
pt B 6 0 s
pt C 8.4 2.4 e
pt D 2.4 2.4 -
pt S 4.2 8 n
pt M 6.3 5.2 e
pt N 3.3 5.2 -
poly A B M N fill dashed
seg A B accent
seg B M accent
seg B C
seg C D dashed
seg D A dashed
seg S A
seg S B
seg S C
seg S D dashed
text 2.75 5.7 "N"
text 1.9 2.75 "D"
\`\`\`

A. $24$ // Это только пирамида $SABN$, часть верхнего куска.
*B. $36$
C. $48$ // Плоскость через середины рёбер не обязана делить объём пополам.
D. $60$ // Это объём не того куска: точки $S$ в нём нет.
E. $72$ // Это всё, кроме пирамиды $SABN$. Плоскость отрезает по-другому.

hint: Раздели верхний кусок на пирамиды $SABN$ и $SBMN$. Сравни их с половинами большой пирамиды, $SABD$ и $SBCD$.
solution:
Плоскость $SBD$ делит большую пирамиду на две: основания $ABD$ и $BCD$ равны, высота общая. Объёмы $SABD$ и $SBCD$ по 48.

Пирамида $SABN$: как и у $SABD$, вершина $B$, а основание $SAN$ вместо $SAD$. $N$ середина $SD$, площадь вдвое меньше. Объём $48 : 2 = 24$.

Пирамида $SBMN$: вершина $B$, основание $SMN$ вместо $SCD$. Стороны $SM$ и $SN$ вдвое короче, площадь в 4 раза меньше. Объём $48 : 4 = 12$.

Верхний кусок $24 + 12 = 36$.
`;export{e as default};