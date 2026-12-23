import sympy as sp

from amc import notes, problem
from geo import P, S, angle, area, circumradius, dist, tri

rad = sp.rad


@notes("ge-trig")
def _():
    A, B, C = P(4, 0), P(0, 3), P(0, 0)
    a = angle(B, A, C)
    assert [sp.simplify(f(a)) for f in (sp.sin, sp.cos, sp.tan)] == [S(3, 5), S(4, 5), S(3, 4)]
    assert S(5, 13) ** 2 + S(12, 13) ** 2 == 1
    assert sp.sin(rad(30)) == S(1, 2) and sp.cos(rad(30)) == sp.sqrt(3) / 2 == sp.sin(rad(60))
    assert sp.sin(rad(45)) == sp.cos(rad(45)) == sp.sqrt(2) / 2 and sp.cos(rad(60)) == S(1, 2)
    assert sp.sin(rad(120)) == sp.sqrt(3) / 2 and sp.cos(rad(120)) == -S(1, 2)
    assert area(P(0, 0), P(6, 0), P(8 * sp.cos(rad(30)), 4)) == 12
    assert dist(P(8, 0), P(S(5) / 2, 5 * sp.sqrt(3) / 2)) == 7
    assert 6 / sp.sin(rad(30)) == 12
    # приёмы
    assert angle(*[tri(3, 5, 7)[i] for i in (0, 1, 2)]) == 2 * sp.pi / 3
    assert angle(*tri(5, 8, 7)) == sp.pi / 3 == angle(*tri(3, 8, 7))
    A, B, C = tri(5, 6, 5)
    assert dist(A, P(2, 0)) ** 2 == 17
    b, c = sp.symbols("b c")
    s = sp.solve([b + c - 7, b * b + c * c - b * c - 25], [b, c])
    assert sp.simplify(s[0][0] * s[0][1]) == 8 and sp.simplify(8 * sp.sin(rad(60)) / 2 - 2 * sp.sqrt(3)) == 0
    assert 10 * sp.sin(rad(45)) == 5 * sp.sqrt(2)
    A, B, C = tri(5, 6, 7)
    assert dist(A, P(3, 0)) ** 2 == 28


@problem("ge-trig-1")
def _():
    b = sp.symbols("b", positive=True)
    return sp.solve(b ** 2 / 26 ** 2 - (1 - S(5, 13) ** 2), b)[0]


@problem("ge-trig-2")
def _():
    return area(P(0, 0), P(8, 0), P(5 * sp.cos(rad(150)), 5 * sp.sin(rad(150))))


@problem("ge-trig-3")
def _():
    return dist(P(5, 0), P(3 * sp.cos(rad(120)), 3 * sp.sin(rad(120))))


@problem("ge-trig-4")
def _():
    return circumradius(*tri(6, 6, 6))  # угол 60 при любой форме, берём равносторонний


@problem("ge-trig-5")
def _():
    return dist(tri(5, 8, 7)[0], P(6, 0))


@problem("ge-trig-6")
def _():
    on = lambda d: P(2 * sp.cos(rad(d)), 2 * sp.sin(rad(d)))
    return sp.nsimplify(sp.simplify(area(on(0), on(90), on(210))))  # дуги 90, 120, 150


@problem("ge-trig-7")
def _():
    good = [(b, 13 - b) for b in range(1, 7) if b * b + (13 - b) ** 2 - b * (13 - b) == 49]
    b, c = good[0]
    A, B, C = tri(c, 7, b)
    return sp.simplify(area(A, B, C) / 10)
