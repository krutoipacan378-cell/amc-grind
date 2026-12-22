from fractions import Fraction as F

import sympy as sp

from amc import notes, problem, simulate


def area(*pts):
    """Площадь многоугольника по координатам вершин."""
    return abs(sum(F(x1) * y2 - F(x2) * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]))) / 2


def meeting(T, t):
    return area((0, 0), (t, 0), (T, T - t), (T, T), (T - t, T), (0, t)) / (T * T)


@notes("cp-geometric")
def _():
    assert area((0, 0), (1, 0), (0, 1)) == F(1, 2)
    assert meeting(60, 15) == F(7, 16) == 1 - F(3, 4) ** 2
    assert F(2, 6) ** 2 == F(1, 9)
    assert area((0, 0), (F(1, 2), 1), (0, 1)) == F(1, 4)
    assert area((0, 0), (1, 0), (1, F(1, 2)), (F(1, 2), 1), (0, 1)) == F(7, 8)
    assert F(25, 100) == F(1, 4)


@problem("cp-geometric-1")
def _():
    x = sp.symbols("x", real=True)
    good = sp.solve_univariate_inequality(x ** 2 < 4, x, relational=False) & sp.Interval(-3, 5)
    return good.measure / 8


@simulate("cp-geometric-1")
def _(r):
    return r.uniform(-3, 5) ** 2 < 4


@problem("cp-geometric-2")
def _():
    return F(5 ** 2 - 3 ** 2, 5 ** 2)


@simulate("cp-geometric-2")
def _(r):
    while True:
        d = r.uniform(-5, 5) ** 2 + r.uniform(-5, 5) ** 2
        if d <= 25:
            return d > 9


@problem("cp-geometric-3")
def _():
    s = sp.symbols("s", real=True)
    left = sp.solve_univariate_inequality(1 - s >= 3 * s, s, relational=False)
    right = sp.solve_univariate_inequality(s >= 3 * (1 - s), s, relational=False)
    return ((left | right) & sp.Interval(0, 1)).measure


@simulate("cp-geometric-3")
def _(r):
    s = r.random()
    return max(s, 1 - s) >= 3 * min(s, 1 - s)


@problem("cp-geometric-4")
def _():
    return area((0, 0), (2, 0), (2, 2)) / 6


@simulate("cp-geometric-4")
def _(r):
    return r.uniform(0, 2) > r.uniform(0, 3)


@problem("cp-geometric-5")
def _():
    return meeting(60, 20)


@simulate("cp-geometric-5")
def _(r):
    return abs(r.uniform(0, 60) - r.uniform(0, 60)) <= 20


@problem("cp-geometric-6")
def _():
    return area((1, 1), (4, 1), (4, 4), (1, 4)) / area((0, 0), (5, 0), (5, 5), (0, 5))


@simulate("cp-geometric-6")
def _(r):
    x, y = r.uniform(0, 100) % 5, r.uniform(0, 100) % 5
    return 1 <= x <= 4 and 1 <= y <= 4


@problem("cp-geometric-7")
def _():
    x = sp.symbols("x", nonnegative=True)
    return sp.integrate(sp.sqrt(1 - x ** 2) - (1 - x), (x, 0, 1))


@simulate("cp-geometric-7")
def _(r):
    x, y = r.random(), r.random()
    return x + y > 1 and x * x + y * y < 1
