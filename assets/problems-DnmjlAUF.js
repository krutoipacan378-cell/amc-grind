var e=`=== ge-bisector-1 #7
In triangle $ABC$, $AB = 8$, $AC = 12$, and $BC = 15$. The bisector of $\\angle A$ meets $BC$ at $D$. What is $CD$?

\`\`\`fig
pt B 0 0 sw
pt C 15 0 se
pt A 4.833 6.375 n
pt D 6 0 s
poly A B C
seg A D accent
len A B "8" w
len A C "12" ne
\`\`\`

A. $6$ // Это длина $BD$, части рядом со стороной 8.
B. $\\dfrac{15}{2}$ // Это половина стороны. Так делит медиана, а не биссектриса.
*C. $9$
D. $10$ // Это $15 \\cdot \\dfrac{8}{12}$. Отношение $8 : 12$ сравнивает две части между собой, а не часть со всей стороной.
E. $12$ // Это сторона $AC$.

hint: Как относятся $BD$ и $CD$? Сколько всего частей в стороне 15?
solution:
По теореме о биссектрисе $BD : CD = 8 : 12 = 2 : 3$.

Всего 5 частей, одна часть $15 : 5 = 3$.

$CD = 3 \\cdot 3 = 9$.

=== ge-bisector-2 #9
In right triangle $ABC$, $\\angle C = 90^\\circ$, $AC = 6$, and $BC = 8$. The bisector of $\\angle A$ meets $BC$ at $D$. What is $CD$?

\`\`\`fig
pt C 0 0 sw
pt B 8 0 se
pt A 0 6 n
pt D 3 0 s
poly A B C
seg A D accent
right A C B
len A C "6" w
\`\`\`

*A. $3$
B. $\\dfrac{24}{7}$ // Сторона $BC$ поделена в отношении катетов $6 : 8$. Нужны стороны, выходящие из вершины $A$.
C. $4$ // Это половина $BC$. Так делит медиана, а не биссектриса.
D. $\\dfrac{24}{5}$ // Это высота к гипотенузе.
E. $5$ // Это длина $DB$, части у гипотенузы.

hint: Какие две стороны выходят из вершины $A$? Найди вторую из них.
solution:
Гипотенуза $AB = \\sqrt{6^2 + 8^2} = 10$. Из вершины $A$ выходят стороны $AC = 6$ и $AB = 10$.

$CD : DB = 6 : 10 = 3 : 5$. Всего 8 частей, и $BC = 8$, одна часть равна 1.

$CD = 3$.

=== ge-bisector-3 #12
In triangle $ABC$, medians $AD$ and $BE$ are perpendicular. If $AD = 9$ and $BE = 12$, what is the area of triangle $ABC$?

\`\`\`fig
pt A -6 0 w
pt B 0 -8 s
pt C 6 8 ne
pt D 3 0 e
pt E 0 4 nw
pt G 0 0 -
poly A B C
seg A D accent
seg B E accent
right A G B
\`\`\`

A. $24$ // Это площадь только треугольника $ABG$, где $G$ точка пересечения медиан.
B. $36$ // Проверь, какую долю площади занимает треугольник $ABG$, где $G$ точка пересечения медиан.
C. $54$ // Это $\\dfrac{9 \\cdot 12}{2}$, площадь четырёхугольника $ABDE$. Диагонали у него $AD$ и $BE$.
*D. $72$
E. $108$ // Это $9 \\cdot 12$. Медианы не основание и высота.

hint: Пусть медианы пересекаются в $G$. Чему равны $AG$ и $BG$? Какую часть площади занимает треугольник $ABG$?
solution:
Точка $G$ делит медианы в отношении $2 : 1$ от вершины: $AG = \\dfrac{2}{3} \\cdot 9 = 6$, $BG = \\dfrac{2}{3} \\cdot 12 = 8$.

Угол $AGB$ прямой, площадь $ABG$ равна $\\dfrac{6 \\cdot 8}{2} = 24$.

Это треть всей площади: $3 \\cdot 24 = 72$.

=== ge-bisector-4 #14
In triangle $ABC$, the bisector of $\\angle A$ meets $BC$ at $D$. If $BD = 4$, $DC = 6$, and the perimeter of triangle $ABC$ is $35$, what is $AB$?

\`\`\`fig
pt B 0 0 sw
pt C 10 0 se
pt A -1.25 9.922 n
pt D 4 0 s
poly A B C
seg A D accent
len B D "4" s
len D C "6" s
\`\`\`

A. $5$ // Это длина одной части, а не стороны.
*B. $10$
C. $\\dfrac{25}{2}$ // Это $25 : 2$: стороны $AB$ и $AC$ посчитаны равными.
D. $14$ // Это $35 \\cdot \\dfrac{4}{10}$: в отношении $4 : 6$ поделён весь периметр вместе со стороной $BC$.
E. $15$ // Это длина $AC$, она рядом с большей частью.

hint: Чему равна сумма $AB + AC$? А отношение $AB : AC$?
solution:
$BC = 4 + 6 = 10$, поэтому $AB + AC = 35 - 10 = 25$.

$AB : AC = BD : DC = 4 : 6 = 2 : 3$. Всего 5 частей по 5.

$AB = 2 \\cdot 5 = 10$.

=== ge-bisector-5 #16
In triangle $ABC$, $AB = 12$, $AC = 9$, and $BC = 7$. The bisector of $\\angle A$ meets $BC$ at $D$, and the bisector of $\\angle B$ meets $AD$ at $I$. What is $\\dfrac{AI}{ID}$?

\`\`\`fig
pt B 0 0 sw
pt C 7 0 se
pt A 8 8.944 n
pt D 4 0 s
pt I 5 2.236 -
pt E 7.368 3.295 -
poly A B C
seg A D accent
seg B E accent
len A B "12" nw
len A C "9" e
text 4.5 3 "I"
\`\`\`

A. $\\dfrac{9}{7}$ // Это $AC : BC$. К отрезку $AD$ эти стороны не относятся.
B. $\\dfrac{4}{3}$ // Это $AB : AC$. Так биссектриса из $A$ делит сторону $BC$.
C. $\\dfrac{12}{7}$ // Это $AB : BC$. Так биссектриса из $B$ делит сторону $AC$, а не отрезок $AD$.
D. $2$ // В отношении $2 : 1$ делятся медианы, а не биссектрисы.
*E. $3$

hint: Сначала найди $BD$. Потом посмотри на треугольник $ABD$: в нём $BI$ это биссектриса.
solution:
Биссектриса $AD$: $BD : DC = 12 : 9 = 4 : 3$. $BC = 7$, поэтому $BD = 4$.

В треугольнике $ABD$ отрезок $BI$ биссектриса угла $B$:

$$\\dfrac{AI}{ID} = \\dfrac{AB}{BD} = \\dfrac{12}{4} = 3$$

=== ge-bisector-6 #19
In triangle $ABC$, $\\angle A = 120^\\circ$, $AB = 12$, and $AC = 4$. The bisector of $\\angle A$ meets $BC$ at $D$. What is $AD$?

\`\`\`fig
pt B -10.392 0 sw
pt C 3.464 4 e
pt A 0 6 n
pt D 0 3 s
poly A B C
seg A D accent
len A B "12" nw
len A C "4" ne
\`\`\`

A. $2$ // Это половина $AC$. Так было бы, если бы угол $ADC$ был прямым.
*B. $3$
C. $4$ // Взято $AD = AC$. Угол $DAC$ равен 60°, но остальные углы треугольника $ADC$ не 60°.
D. $6$ // Это половина $AB$. Так было бы, если бы угол $ADB$ был прямым.
E. $8$ // Это среднее сторон 12 и 4. Биссектриса здесь короче обеих сторон.

hint: Проведи через $D$ прямую, параллельную $AB$, до стороны $AC$. Какие углы у получившегося треугольника с вершиной $A$?
solution:
\`\`\`fig
pt B -10.392 0 sw
pt C 3.464 4 e
pt A 0 6 n
pt D 0 3 s
pt E 2.598 4.5 ne
poly A D E fill accent
poly A B C
len A D "x" w
\`\`\`

Проведём $DE \\parallel AB$, точка $E$ на $AC$. Угол $DAE$ равен 60°, угол $ADE$ равен углу $BAD$, это тоже 60°. Треугольник $ADE$ равносторонний, пусть его сторона $x$.

Треугольники $CDE$ и $CBA$ подобны:

$$\\dfrac{DE}{BA} = \\dfrac{CE}{CA}, \\quad \\dfrac{x}{12} = \\dfrac{4 - x}{4}$$

$x = 3(4 - x)$, $4x = 12$, $x = 3$.

=== ge-bisector-7 #22
In triangle $ABC$, $AB = 4$, $AC = 6$, and $BC = 5$. The bisector of $\\angle A$ is line $\\ell$. Points $E$ and $F$ are the feet of the perpendiculars from $B$ and $C$ to $\\ell$. What is $EF$?

\`\`\`fig
pt B 0 0 sw
pt C 5 0 se
pt A 0.5 3.969 n
pt D 2 0 -
pt E 1.75 0.661 -
pt F 2.375 -0.992 -
pt L 2.6 -1.587 -
poly A B C
seg A L accent
seg B E
seg C F
right B E A
right C F A
text 2.2 0.95 "E"
text 1.9 -1.05 "F"
text 3 -1.6 "ℓ"
len A B "4" w
len A C "6" ne
\`\`\`

*A. $\\dfrac{5\\sqrt{2}}{4}$
B. $2$ // Это $6 - 4$. $AE$ и $AF$ это катеты, а 4 и 6 гипотенузы. Разность катетов здесь меньше.
C. $\\dfrac{5}{2}$ // Это половина $BC$. Прямая $\\ell$ проходит не через середину $BC$ и не вдоль неё.
D. $3\\sqrt{2}$ // Это длина биссектрисы от $A$ до $BC$.
E. $5$ // Это длина $BC$. Отрезок $BC$ идёт под углом к $\\ell$, поэтому $EF$ короче.

hint: Пусть $D$ точка пересечения $\\ell$ и $BC$. Найди длину $AD$. Треугольники $ABE$ и $ACF$ подобны: в каком отношении $AE$ и $AF$?
solution:
Биссектриса делит $BC$ в отношении $4 : 6$: $BD = 2$, $DC = 3$. Её длина:

$$AD^2 = 4 \\cdot 6 - 2 \\cdot 3 = 18, \\quad AD = 3\\sqrt{2}$$

Прямоугольные треугольники $ABE$ и $ACF$ подобны, половины угла $A$ равны: $AE : AF = 4 : 6$. Пусть $AE = 2t$, $AF = 3t$, тогда $EF = t$.

Треугольники $BDE$ и $CDF$ тоже подобны: углы при $D$ вертикальные, углы $E$ и $F$ прямые. $ED : DF = BD : DC = 2 : 3$, а $ED + DF = EF = t$. Значит, $ED = \\dfrac{2}{5}t$.

$AD = 2t + \\dfrac{2}{5}t = \\dfrac{12}{5}t = 3\\sqrt{2}$, откуда $t = \\dfrac{5 \\cdot 3\\sqrt{2}}{12}$.

$EF = \\dfrac{5\\sqrt{2}}{4}$.
`;export{e as default};