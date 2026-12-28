var e=`=== ge-surfaces-1 #6
Six cubes, each with edge length $2$, are glued together to form a solid $1$ cube wide, $2$ cubes deep, and $3$ cubes tall. What is the surface area of the solid?

A. $22$ // Ребро каждого куба не 1. Найди настоящие размеры коробки.
B. $44$ // Посчитаны не все грани.
C. $48$ // Это объём тела, а не поверхность.
*D. $88$
E. $144$ // Это поверхность шести отдельных кубов. Склеенные грани уже не снаружи.

hint: Какие размеры у получившейся коробки?
solution:
Коробка имеет размеры $2$, $4$ и $6$.

$$S = 2(2 \\cdot 4 + 4 \\cdot 6 + 2 \\cdot 6)$$

В скобках $8 + 24 + 12 = 44$, поверхность $88$.

=== ge-surfaces-2 #8
A $4 \\times 5 \\times 6$ rectangular block of wood is painted on all six faces and then cut into $120$ unit cubes. How many of the unit cubes have paint on exactly two faces?

\`\`\`fig
# 3d
pt A 0 0
pt B 6 0
pt C 6 5
pt D 0 5
pt b 7.6 1.2
pt c 7.6 6.2
pt d 1.6 6.2
poly A B C D fill
seg B b
seg b c
seg C c
seg c d
seg d D
len A B "6" s
len A D "5" w
len B b "4" se
\`\`\`

A. $24$ // Это кубики без краски, внутренняя коробка $2 \\times 3 \\times 4$.
*B. $36$
C. $44$ // Сюда попали и кубики в углах, у них три покрашенные грани.
D. $52$ // Это кубики с одной покрашенной гранью.
E. $60$ // Это сумма длин всех рёбер, $4(4 + 5 + 6)$. Угловые кубики так посчитаны по три раза.

hint: Где стоят кубики с двумя покрашенными гранями? Сколько их на ребре длины 6, если углы не считать?
solution:
Такие кубики стоят вдоль рёбер, но не в углах. На ребре длины $n$ их $n - 2$.

Рёбер каждой длины по 4: на ребре 4 два кубика, на ребре 5 три, на ребре 6 четыре.

$4 \\cdot (2 + 3 + 4) = 36$.

=== ge-surfaces-3 #11
A cylindrical post has height $12$ and circumference $8$. A string starts at the bottom of the post, winds evenly around it exactly twice, and ends at the top, directly above its starting point. What is the length of the string?

\`\`\`fig
# 3d
pt O 0 0
pt T 0 6
pt L -1.5 0
pt R 1.5 0
pt l -1.5 6
pt r 1.5 6
pt a -1.5 1.5
pt b 1.5 3
pt c -1.5 4.5
pt d 1.5 6
ellipse O 1.5 0.35
ellipse T 1.5 0.35
seg L l
seg R r
seg R a accent
seg a b dashed
seg b c accent
seg c d dashed
len L l "12" w
\`\`\`

A. $12$ // Это высота столба. Верёвка ещё и обходит его вокруг.
B. $4\\sqrt{13}$ // Это $\\sqrt{8^2 + 12^2}$, верёвка с одним оборотом.
*C. $20$
D. $28$ // Это $16 + 12$: горизонтальный и вертикальный сдвиги сложены. Верёвка идёт наискосок.
E. $8\\sqrt{13}$ // Это $2\\sqrt{8^2 + 12^2}$: каждый оборот посчитан на всю высоту.

hint: Разверни стенку столба в плоскость. На сколько верёвка сдвигается вбок за два оборота?
solution:
На развёртке верёвка это прямой отрезок. Вверх она проходит 12, вбок два оборота по 8, то есть 16.

$$\\sqrt{12^2 + 16^2} = \\sqrt{400} = 20$$

=== ge-surfaces-4 #14
A sector with radius $10$ and central angle $216^\\circ$ is cut from paper. Its two straight edges are joined to form the side of a cone. What is the volume of the cone?

\`\`\`fig
pt O 0 0 -
pt A 10 0 -
pt B -8.09 -5.878 -
arc O 10 0 216 accent
seg O A accent
seg O B accent
dot O
text 5 -1.1 "10"
text -0.6 1.6 "216°"
\`\`\`

*A. $96\\pi$
B. $120\\pi$ // Высотой взята образующая 10. Высота конуса короче.
C. $128\\pi$ // Радиус и высота перепутаны местами.
D. $288\\pi$ // Проверь формулу объёма: у конуса она не такая, как у цилиндра.
E. $360\\pi$ // Это $36\\pi \\cdot 10$: забыт множитель $\\dfrac{1}{3}$, и высотой взята образующая.

hint: Дуга сектора станет окружностью основания. Какой у неё радиус? Чем станет радиус сектора?
solution:
Дуга сектора: $\\dfrac{216}{360} \\cdot 2\\pi \\cdot 10 = 12\\pi$. Это окружность основания, $2\\pi r = 12\\pi$, $r = 6$.

Радиус сектора 10 становится образующей. Высота $\\sqrt{10^2 - 6^2} = 8$.

Объём $\\dfrac{1}{3} \\cdot 36\\pi \\cdot 8 = 96\\pi$.

=== ge-surfaces-5 #17
A cube has edge length $4$. A plane passes through the midpoints of six of its edges, and the cross-section is a regular hexagon. What is the area of the hexagon?

\`\`\`fig
# 3d
pt A 0 0
pt B 4 0
pt C 4 4
pt D 0 4
pt a 1.6 1.2
pt b 5.6 1.2
pt c 5.6 5.2
pt d 1.6 5.2
pt p 2 4
pt q 0.8 4.6
pt r 1.6 3.2
pt s 3.6 1.2
pt t 4.8 0.6
pt u 4 2
poly A B C D
seg B b
seg b c
seg C c
seg c d
seg d D
seg A a dashed
seg a b dashed
seg a d dashed
poly p q r s t u fill dashed
seg p q accent
seg t u accent
seg u p accent
len A B "4" s
\`\`\`

A. $2\\sqrt{3}$ // Это площадь только части шестиугольника.
B. $8\\sqrt{3}$ // Это сечение через три вершины куба, треугольник со стороной $4\\sqrt{2}$.
C. $16$ // Это площадь грани. Сечение проходит наискосок, его площадь другая.
*D. $12\\sqrt{3}$
E. $16\\sqrt{2}$ // Это прямоугольное сечение через два противоположных ребра.

hint: Сторона шестиугольника соединяет середины двух соседних рёбер одной грани. Какой она длины?
solution:
Сторона шестиугольника это гипотенуза с катетами 2 и 2, то есть $2\\sqrt{2}$.

Правильный шестиугольник состоит из 6 равносторонних треугольников с этой стороной. Площадь одного:

$$\\dfrac{(2\\sqrt{2})^2 \\sqrt{3}}{4} = \\dfrac{8\\sqrt{3}}{4} = 2\\sqrt{3}$$

Всего $6 \\cdot 2\\sqrt{3} = 12\\sqrt{3}$.

=== ge-surfaces-6 #18
A rectangular box measures $3 \\times 4 \\times 5$. An ant walks along the surface of the box from one vertex to the vertex farthest from it. What is the length of the shortest path the ant can take?

\`\`\`fig
# 3d
pt A 0 0
pt B 5 0
pt C 5 3
pt D 0 3
pt b 6.6 1.2
pt c 6.6 4.2
pt d 1.6 4.2
pt a 1.6 1.2
poly A B C D
seg B b
seg b c
seg C c
seg c d
seg d D
seg A a dashed
seg a b dashed
seg a d dashed
dot A
dot c
len A B "5" s
len B b "4" se
len b c "3" e
\`\`\`

A. $5\\sqrt{2}$ // Это диагональ внутри коробки. Муравей ходит только по поверхности.
*B. $\\sqrt{74}$
C. $4\\sqrt{5}$ // Это длина на другой развёртке, со сторонами 4 и 8. Есть короче.
D. $3\\sqrt{10}$ // Это длина на развёртке со сторонами 3 и 9. Есть короче.
E. $12$ // Это $3 + 4 + 5$, путь по рёбрам.

hint: Путь идёт через две соседние грани. Разверни их в один прямоугольник. Сколько есть разных способов?
solution:
Две соседние грани на развёртке дают прямоугольник: одна сторона это ребро, другая сумма двух остальных рёбер. Диагональ:

- 3 и $4 + 5$: $\\sqrt{9 + 81} = \\sqrt{90}$
- 4 и $3 + 5$: $\\sqrt{16 + 64} = \\sqrt{80}$
- 5 и $3 + 4$: $\\sqrt{25 + 49} = \\sqrt{74}$

Самый короткий путь $\\sqrt{74}$.

=== ge-surfaces-7 #21
Four spheres of radius $1$ rest on a table so that their centers form a square and each sphere touches the two next to it. A fifth sphere of radius $1$ rests on top, touching all four. What is the distance from the table to the highest point of the fifth sphere?

\`\`\`fig
# 3d
pt P 1 1
pt Q 3.828 1
pt T 2.414 2.414
pt a -0.4 0
pt b 5.228 0
seg a b
circle P 1
circle Q 1
circle T 1 fill accent
dot P
dot Q
dot T
text 2.414 -0.45 "разрез по диагонали"
\`\`\`

A. $\\sqrt{2}$ // Это только высота центра верхнего шара над центрами нижних.
B. $1 + \\sqrt{2}$ // Высота посчитана не от стола до самой верхней точки. Проверь оба конца отрезка.
C. $2\\sqrt{2}$ // Это диагональ квадрата из центров.
D. $3$ // Высота между центрами взята 1. Посчитай её через расстояние между центрами.
*E. $2 + \\sqrt{2}$

hint: Соедини центры пяти шаров. Получится пирамида, все рёбра которой равны 2. Какая у неё высота?
solution:
Центры нижних шаров это квадрат со стороной 2, его диагональ $2\\sqrt{2}$. От вершины квадрата до его середины $\\sqrt{2}$.

От верхнего центра до каждого нижнего $1 + 1 = 2$. Высота пирамиды:

$$\\sqrt{2^2 - (\\sqrt{2})^2} = \\sqrt{2}$$

Нижние центры на высоте 1 над столом, над верхним центром ещё 1. Всего $1 + \\sqrt{2} + 1$, это $2 + \\sqrt{2}$.
`;export{e as default};