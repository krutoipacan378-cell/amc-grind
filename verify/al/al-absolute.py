from fractions import Fraction as F

import sympy as sp

from amc import notes, problem

x = sp.symbols("x", real=True)
grid = lambda lo, hi, d=1: [F(n, d) for n in range(lo * d, hi * d + 1)]


@notes("al-absolute")
def _():
    assert [n for n in range(-20, 20) if abs(2 * n - 1) == 7] == [-3, 4]
    assert [n for n in range(-20, 20) if abs(n - 5) < 3] == [3, 4, 5, 6, 7]
    assert all((abs(v - 5) >= 3) == (v <= 2 or v >= 8) for v in grid(-10, 20, 4))
    g = lambda v: abs(v - 1) + abs(v - 6)
    assert all(g(v) == 5 for v in grid(1, 6, 4)) and min(map(g, grid(-9, 20, 4))) == 5 and g(8) == 9
    # Приёмы
    assert [v for v in grid(-20, 20, 4) if abs(v - 2) == abs(v - 10)] == [6]
    assert [v for v in grid(-20, 20, 4) if abs(abs(v) - 3) == 5] == [-8, 8]
    h = lambda v: abs(v - 1) + abs(v - 4) + abs(v - 10)
    assert min(map(h, grid(-9, 20, 4))) == 9 == h(4)
    assert 4 * F(6 * 3, 2) == 36
    assert len(sp.solveset(sp.Abs(x**2 - 4) - 4, x, sp.S.Reals)) == 3
    # Объяснения
    q = lambda v: sum(abs(v - p) for p in (1, 4, 9, 12))
    assert q(1) == q(12) == 22 and q(0) == 26
    count = lambda k: 0 if k < 0 else len({r for s in (1, -1) for r in sp.solve(x**2 - 6 * x + 5 - s * k, x)})
    assert [count(k) for k in (-1, 0, 1, 2, 3, 4, 5)] == [0, 2, 4, 4, 4, 3, 2]


@problem("al-absolute-1")
def _():
    return sum(sp.solveset(sp.Abs(2 * x - 5) - 9, x, sp.S.Reals))


@problem("al-absolute-2")
def _():
    return sum(abs(2 * n - 3) < 11 for n in range(-100, 100))


@problem("al-absolute-3")
def _():
    return sum(abs(n - 4) + abs(n + 3) == 7 for n in range(-100, 100))


@problem("al-absolute-4")
def _():
    # кусочно-линейная функция с целыми изломами и наклоном 1: все решения целые
    return sum(v for v in grid(-50, 50, 2) if abs(abs(v - 2) - 5) == 3).numerator


@problem("al-absolute-5")
def _():
    return min(sum(abs(v - p) for p in (1, 4, 9, 12)) for v in grid(-20, 30, 4)).numerator


@problem("al-absolute-6")
def _():
    # ширина среза на высоте y: 2 * (12 - 3|y|) / 2
    y = sp.symbols("y")
    return 2 * sp.integrate(12 - 3 * y, (y, 0, 4))


@problem("al-absolute-7")
def _():
    n = 0
    for k in range(-20, 21):
        if k >= 0:
            sols = {r for s in (1, -1) for r in sp.solve(x**2 - 6 * x + 5 - s * k, x)}
            n += len(sols) == 4
    return n
