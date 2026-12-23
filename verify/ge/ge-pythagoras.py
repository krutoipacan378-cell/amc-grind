import sympy as sp

from amc import notes, problem
from geo import P, S, area, dist, foot, tri


@notes("ge-pythagoras")
def _():
    assert sp.sqrt(4 + 16) == 2 * sp.sqrt(5)
    for a, b, c in [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (18, 24, 30)]:
        assert a * a + b * b == c * c
    assert sp.simplify(6 / sp.sqrt(2) - 3 * sp.sqrt(2)) == 0
    assert dist(P(0, 0), P(5, 5 * sp.sqrt(3))) == 10
    A, B, C = P(6, 0), P(0, 8), P(0, 0)
    H = foot(C, A, B)
    assert dist(C, H) == S(24) / 5 and dist(A, H) == S(18) / 5 and dist(C, (A + B) / 2) == 5
    assert 36 < 16 + 25 and 49 > 16 + 25
    # приёмы
    A, B, C = P(6, 6), P(0, 0), P(6 + 2 * sp.sqrt(3), 0)
    assert sp.simplify(dist(A, C) - 2 * dist(P(6, 0), C)) == 0  # 60 градусов
    assert dist(P(0, 0), P(6, 8)) == 10
    x = sp.symbols("x")
    assert sp.solve(x ** 2 - (9 - x) ** 2 - 9, x) == [5]
    assert 1 + 64 - 16 == 49
    assert sp.solve((12 - x) ** 2 - x ** 2 - 24, x) == [5]


@problem("ge-pythagoras-1")
def _():
    return dist(P(0, 0), P(0, 9) + P(5, 0) + P(0, 3))


@problem("ge-pythagoras-2")
def _():
    a = sp.symbols("a", positive=True)
    return 3 * sp.solve(a ** 2 - (a / 2) ** 2 - 36, a)[0]


@problem("ge-pythagoras-3")
def _():
    A, B, C = P(15, 0), P(0, 20), P(0, 0)
    return dist(foot(C, A, B), (A + B) / 2)


@problem("ge-pythagoras-4")
def _():
    n = 0
    for x in range(1, 50):
        a, b, c = sorted((6, 8, x))
        n += a + b > c and a * a + b * b > c * c
    return n


@problem("ge-pythagoras-5")
def _():
    x, y = sp.symbols("x y")
    # точки, равноудалённые от A(0,0) и C(8,4), на сторонах y = 0 и y = 4
    eq = lambda px, py: px ** 2 + py ** 2 - (px - 8) ** 2 - (py - 4) ** 2
    return dist(P(sp.solve(eq(x, 0), x)[0], 0), P(sp.solve(eq(x, 4), x)[0], 4))


@problem("ge-pythagoras-6")
def _():
    A = P(6, 6)
    assert dist(A, P(0, 0)) == 6 * sp.sqrt(2)
    c = sp.symbols("c", positive=True)
    cx = [v for v in sp.solve((c - 6) * sp.tan(sp.pi / 6) - 6, c)][0]
    return area(P(0, 0), P(cx, 0), A)


@problem("ge-pythagoras-7")
def _():
    a, b = sp.symbols("a b", positive=True)
    c = 20 - a - b
    sol = sp.solve([a ** 2 + b ** 2 - c ** 2, a * b - 4 * c], [a, b], dict=True)
    vals = {sp.nsimplify(sp.simplify(c.subs(s))) for s in sol}
    assert len(vals) == 1
    return vals.pop()
