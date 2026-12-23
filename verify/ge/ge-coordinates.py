from math import gcd

import sympy as sp

from amc import notes, problem
from geo import P, S, area, dist, foot, meet


def side(a, b, p):
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])


@notes("ge-coordinates")
def _():
    assert dist(P(1, 2), P(4, 6)) == 5 and (P(1, 2) + P(7, 6)) / 2 == P(4, 4)
    assert S(8 - 2, 3 - 1) == 3 and 3 * 1 - 1 == 2 and S(2, 3) * S(-3, 2) == -1
    x, y = sp.symbols("x y")
    assert sp.expand((x - 3) ** 2 + (y + 2) ** 2 - 25 - (x ** 2 + y ** 2 - 6 * x + 4 * y - 12)) == 0
    assert dist(P(0, 0), foot(P(0, 0), P(0, S(5) / 2), P(S(10) / 3, 0))) == 2
    assert area(P(0, 0), P(4, 1), P(2, 5)) == 9 and 4 + 3 - 1 == 6
    assert [i for i in range(7) if 4 * i % 6 == 0] == [0, 3, 6]
    # приёмы
    assert meet(P(0, 0), P(4, 2), P(4, 0), P(0, 4)) == P(S(8) / 3, S(4) / 3)
    assert dist(P(0, -1), P(4, 2)) == 5
    assert P(0, 0) + P(7, 4) == P(5, 1) + P(2, 3)
    assert dist(P(0, 0), P(3, 4)) == 5
    assert 20 - S(4 * 1, 2) - S(2 * 4, 2) - S(2 * 5, 2) == 9


@problem("ge-coordinates-1")
def _():
    A, B, C = P(1, 2), P(7, 5), P(9, 10)
    return sum(A + (C - B))


@problem("ge-coordinates-2")
def _():
    x = sp.symbols("x")
    return sp.solve(P(x - 2, -7).dot(P(1, 2)), x)[0]


@problem("ge-coordinates-3")
def _():
    return area(P(0, 0), P(6, 1), P(5, 5), P(1, 4))


@problem("ge-coordinates-4")
def _():
    x, y = sp.symbols("x y", real=True)
    pts = sp.solve([x ** 2 + y ** 2 - 10 * x - 24 * y + 153, 12 * x - 5 * y], [x, y])
    return max(dist(P(0, 0), P(*p)) for p in pts)


@problem("ge-coordinates-5")
def _():
    x = sp.symbols("x", real=True)
    f = sp.sqrt((x - 1) ** 2 + 9) + sp.sqrt((x - 7) ** 2 + 25)
    return min((sp.simplify(f.subs(x, r)) for r in sp.solve(sp.diff(f, x), x)), key=sp.N)


@problem("ge-coordinates-6")
def _():
    t = [(0, 0), (12, 3), (4, 9)]
    return sum(all(side(t[i], t[(i + 1) % 3], (x, y)) > 0 for i in range(3)) for x in range(13) for y in range(10))


@problem("ge-coordinates-7")
def _():
    A, B, C, D = P(0, 0), P(8, 0), P(6, 6), P(2, 4)
    s = sp.symbols("s", positive=True)
    E = B + (C - B) * s
    s0 = sp.solve(8 * E[1] / 2 - area(A, B, C, D) / 2, s)[0]
    E = E.subs(s, s0)
    assert s0 < 1 and area(A, B, E) == area(A, E, C, D)
    return E[1] / E[0]
