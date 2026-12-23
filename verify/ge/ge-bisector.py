import sympy as sp

from amc import notes, problem
from geo import P, S, area, bis, dist, foot, meet, tri


@notes("ge-bisector")
def _():
    A, B, C = tri(6, 10, 9)
    D = bis(A, B, C)
    assert dist(B, D) == 4 and dist(D, C) == 6 and sp.simplify(dist(A, D) ** 2) == 30 == 54 - 24
    assert sp.simplify(area(A, B, D) / area(A, B, C)) == S(2) / 5
    I = meet(A, D, B, bis(B, A, C))
    assert sp.simplify(dist(A, I) / dist(I, D)) == S(3) / 2
    G = (A + B + C) / 3
    assert sp.simplify(dist(A, G) / dist(G, (B + C) / 2)) == 2
    assert sp.simplify(area(A, B, G) / area(A, B, C)) == S(1) / 3
    # приёмы
    k = sp.symbols("k", positive=True)
    A, B, C = tri(10, 20, 15)
    assert sp.solve(5 * k - 20, k) == [4] and dist(B, bis(A, B, C)) == 8
    assert dist(P(0, 0), bis(P(0, 3), P(0, 0), P(4, 0))) == S(3) / 2
    A, B, C = P(0, 0), P(-3 * sp.sqrt(3), -3), P(3 * sp.sqrt(3) / 2, -S(3) / 2)
    assert dist(A, B) == 6 and dist(A, C) == 3 and dist(A, meet(A, P(0, -1), B, C)) == 2
    assert 3 * 4 * 6 / 2 == 36
    A, B, C = tri(5, 7, 9)
    K = A + (C - A) * 5 / 9
    E = foot(B, A, bis(A, B, C))
    assert sp.simplify(dist(E, (B + K) / 2)) == 0


@problem("ge-bisector-1")
def _():
    A, B, C = tri(8, 15, 12)
    return dist(C, bis(A, B, C))


@problem("ge-bisector-2")
def _():
    # D(d, 0) одинаково далека от AC и от AB: 3x + 4y - 24 = 0
    d = sp.symbols("d", positive=True)
    return sp.solve((24 - 3 * d) - 5 * d, d)[0]


@problem("ge-bisector-3")
def _():
    G = P(0, 0)
    A, B = P(-6, 0), P(0, -8)
    C = 3 * G - A - B
    assert dist(A, (B + C) / 2) == 9 and dist(B, (A + C) / 2) == 12
    return area(A, B, C)


@problem("ge-bisector-4")
def _():
    c = sp.symbols("c", positive=True)
    return sp.solve(c * 6 - 4 * (25 - c), c)[0]


@problem("ge-bisector-5")
def _():
    A, B, C = tri(12, 7, 9)
    D = bis(A, B, C)
    I = meet(A, D, B, bis(B, A, C))
    return sp.simplify(dist(A, I) / dist(I, D))


@problem("ge-bisector-6")
def _():
    A, B, C = P(0, 0), P(-6 * sp.sqrt(3), -6), P(2 * sp.sqrt(3), -2)
    assert dist(A, B) == 12 and dist(A, C) == 4
    return dist(A, meet(A, P(0, -1), B, C))


@problem("ge-bisector-7")
def _():
    A, B, C = tri(4, 5, 6)
    D = bis(A, B, C)
    return sp.simplify(dist(foot(B, A, D), foot(C, A, D)))
