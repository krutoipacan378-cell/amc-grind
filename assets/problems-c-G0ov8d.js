var e=`=== cp-expected-value-1 #6
In a game, a player wins $2$ dollars with probability $\\dfrac{1}{2}$, $3$ dollars with probability $\\dfrac{1}{3}$, and $12$ dollars with probability $\\dfrac{1}{6}$. What is the expected number of dollars won?

A. $2$ // Это $2 \\cdot \\dfrac{1}{2} + 3 \\cdot \\dfrac{1}{3}$: выигрыш 12 долларов не учтён.
B. $3$ // Это $2 \\cdot \\dfrac{1}{2} + 12 \\cdot \\dfrac{1}{6}$: выигрыш 3 доллара не учтён.
*C. $4$
D. $\\dfrac{17}{3}$ // Это среднее чисел 2, 3 и 12. Вероятности у них разные, их надо учесть.
E. $17$ // Это сумма $2 + 3 + 12$ без вероятностей.

hint: Умножь каждый выигрыш на его вероятность и сложи.
solution:
$$2 \\cdot \\dfrac{1}{2} + 3 \\cdot \\dfrac{1}{3} + 12 \\cdot \\dfrac{1}{6} = 1 + 1 + 2$$

В среднем $4$ доллара.

=== cp-expected-value-2 #9
A bag contains $4$ red balls and $6$ blue balls. Three balls are drawn at random without replacement. What is the expected number of red balls drawn?

A. $\\dfrac{2}{5}$ // Это среднее для одного шара. Вытащили три.
B. $1$ // Это самое вероятное число красных, а не среднее.
*C. $\\dfrac{6}{5}$
D. $\\dfrac{4}{3}$ // Это $4 : 3$, красные разделены на число вытащенных. Это не вероятность.
E. $\\dfrac{3}{2}$ // Это $3 \\cdot \\dfrac{1}{2}$: красных и синих в мешке не поровну.

hint: С какой вероятностью красный первый шар? А третий, если остальные не показали?
solution:
Каждый из трёх шаров красный с вероятностью $\\dfrac{4}{10} = \\dfrac{2}{5}$: места равноправны. Ожидания складываются, даже без возвращения:

$$3 \\cdot \\dfrac{2}{5} = \\dfrac{6}{5}$$

=== cp-expected-value-3 #13
Two standard dice are rolled, and the larger of the two numbers is recorded. (If the numbers are equal, that number is recorded.) What is the expected value of the recorded number?

A. $\\dfrac{91}{36}$ // Это среднее МЕНЬШЕГО из двух чисел.
B. $\\dfrac{7}{2}$ // Это среднее одного кубика. Наибольшее из двух в среднем больше.
*C. $\\dfrac{161}{36}$
D. $\\dfrac{14}{3}$ // Это среднее, если числа обязательно разные. Одинаковые тоже бывают.
E. $7$ // Это среднее суммы двух кубиков.

hint: Сколько исходов из 36 дают наибольшее ровно 1, 2, 3 и так далее?
solution:
Наибольшее не больше $k$ в $k^2$ исходах. Значит, ровно $k$ в $k^2 - (k-1)^2 = 2k - 1$ исходах: 1, 3, 5, 7, 9, 11.

Сумма всех записанных чисел:

$$1 + 6 + 15 + 28 + 45 + 66 = 161$$

Среднее $\\dfrac{161}{36}$.

=== cp-expected-value-4 #16
Each box of cereal contains one of $3$ different toys, chosen at random, with each toy equally likely. What is the expected number of boxes that must be opened to collect all $3$ toys?

A. $3$ // Столько хватит, только если повезёт и повторов не будет.
B. $\\dfrac{9}{2}$ // Это $\\dfrac{3}{2} + 3$: забыта самая первая коробка.
*C. $\\dfrac{11}{2}$
D. $6$ // Это $1 + 2 + 3$: вторую новую игрушку ждут в среднем $\\dfrac{3}{2}$ коробки, а не 2.
E. $9$ // Это $3 \\cdot 3$: так долго ждут одну определённую игрушку три раза подряд. Сначала подходит любая.

hint: Раздели сбор на этапы: первая новая игрушка, вторая новая, третья новая. Какова вероятность успеха на каждом?
solution:
- Первая игрушка новая всегда: $1$ коробка.
- Вторая новая: подходят 2 игрушки из 3, ждём $1 : \\dfrac{2}{3} = \\dfrac{3}{2}$.
- Третья новая: подходит 1 из 3, ждём $3$.

$$1 + \\dfrac{3}{2} + 3 = \\dfrac{11}{2}$$

=== cp-expected-value-5 #19
Four boys and three girls stand in a row in random order. What is the expected number of pairs of neighbors that consist of a boy and a girl?

A. $\\dfrac{12}{7}$ // Посчитан только порядок «мальчик, девочка». Порядок «девочка, мальчик» тоже подходит.
B. $\\dfrac{144}{49}$ // Это $6 \\cdot \\dfrac{24}{49}$: один человек не может стоять на двух местах, второго выбираем из 6.
C. $3$ // Это $6 \\cdot \\dfrac{1}{2}$: вероятность пары «мальчик и девочка» не равна половине.
*D. $\\dfrac{24}{7}$
E. $6$ // Это число всех соседних пар и наибольшее возможное значение, а не среднее.

hint: Соседних пар мест 6. С какой вероятностью на данной паре мест стоят мальчик и девочка?
solution:
Возьмём одну пару соседних мест. Мальчик и девочка в любом порядке:

$$2 \\cdot \\dfrac{4}{7} \\cdot \\dfrac{3}{6} = \\dfrac{4}{7}$$

Таких пар мест 6, ожидания складываются: $6 \\cdot \\dfrac{4}{7} = \\dfrac{24}{7}$.

=== cp-expected-value-6 #22
Nora rolls a standard die. She may either keep the number rolled or roll the die one more time and take the second number instead. If Nora uses the strategy that makes her expected result as large as possible, what is her expected result?

A. $\\dfrac{7}{2}$ // Это среднее без права перебросить. Возможность выбора его увеличивает.
B. $\\dfrac{25}{6}$ // Это среднее, если перебрасывать только 1 и 2. Число 3 тоже меньше среднего.
*C. $\\dfrac{17}{4}$
D. $\\dfrac{161}{36}$ // Это среднее наибольшего из двух бросков. Но вернуться к первому числу нельзя.
E. $5$ // Это среднее чисел 4, 5, 6. Плохой первый бросок тоже возможен.

hint: Сколько в среднем даст второй бросок? При каких первых числах выгодно бросать ещё раз?
solution:
Второй бросок в среднем даёт $\\dfrac{7}{2}$. Поэтому 4, 5, 6 оставляем, а 1, 2, 3 перебрасываем.

- С вероятностью $\\dfrac{1}{2}$ выпало 4, 5 или 6, среднее $5$.
- С вероятностью $\\dfrac{1}{2}$ перебрасываем, среднее $\\dfrac{7}{2}$.

$$\\dfrac{1}{2} \\cdot 5 + \\dfrac{1}{2} \\cdot \\dfrac{7}{2} = \\dfrac{17}{4}$$

**Подвох.** Это не наибольшее из двух бросков: решать надо до второго броска, и плохой второй результат уже не отменить.
`;export{e as default};