import sympy as sp

from amc import notes, problem
from geo import P, S, area, circumradius, dist, foot, meet, tri


@notes("ge-areas")
def _():
    assert S(60) / 12 == 5 and S(20) * 2 / 5 == 8
    A, B, C = tri(13, 14, 15)
    assert area(A, B, C) == 84 == sp.sqrt(21 * 8 * 7 * 6)
    assert circumradius(*tri(3, 4, 5)) == S(5) / 2 == S(3 * 4 * 5) / 24
    assert sp.simplify(area(*tri(4, 4, 4)) - 4 * sp.sqrt(3)) == 0
    assert area(P(3, 0), P(0, 4), P(-3, 0), P(0, -4)) == 24
    # приёмы
    A, B, C = tri(5, 6, 5)
    assert area(A, B, C) == 12 and dist(C, foot(C, A, B)) == S(24) / 5 and S(12) / 8 == S(3) / 2
    assert area(P(0, 0), P(6, 3), P(3, 6)) == S(27) / 2
    A, B, C = P(1, 5), P(0, 0), P(6, 0)
    D = B + (C - B) / 3
    assert area(A, B, A + (D - A) / 4) / area(A, B, C) == S(1) / 12
    G = meet(P(0, 0), P(1, S(1) / 2), P(0, 1), P(1, 1))
    assert dist(G, P(1, 1)) == 1
    assert 5 ** 2 + 12 ** 2 == 13 ** 2 and 3 * 4 // 2 + 5 * 12 // 2 == 36


@problem("ge-areas-1")
def _():
    y = sp.symbols("y", positive=True)
    h = sp.solve(y ** 2 + 25 - S(52, ) ** 2 / 16, y)[0]
    return area(P(5, 0), P(0, h), P(-5, 0), P(0, -h))


@problem("ge-areas-2")
def _():
    B, C, A = P(0, 0), P(10, 0), P(3, 12)
    assert area(A, B, C) == 60
    D = P(4, 0)
    return area(B, D, (A + D) / 2)


@problem("ge-areas-3")
def _():
    A, B, C = tri(10, 21, 17)
    return min(dist(A, foot(A, B, C)), dist(B, foot(B, A, C)), dist(C, foot(C, A, B)))


@problem("ge-areas-4")
def _():
    # центр (5, r) одинаково далёк от основания и от боковой стороны 12x - 5y = 0
    r = sp.symbols("r", positive=True)
    return sp.solve(60 - 5 * r - 13 * r, r)[0]


@problem("ge-areas-5")
def _():
    return circumradius(*tri(5, 6, 5))


@problem("ge-areas-6")
def _():
    B, C, A = P(0, 0), P(10, 0), P(3, 12)
    D, E = (B + C) / 2, A + (C - A) / 3
    return area(meet(A, D, B, E), D, C, E)


@problem("ge-areas-7")
def _():
    A, B, C, D = P(0, 0), P(14, 0), P(17, 6), P(3, 6)
    assert area(A, B, C, D) == 84
    E, F = (B + C) / 2, C + (D - C) / 3
    return area(meet(A, E, B, F), E, C, F)
