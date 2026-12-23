import sympy as sp

from amc import notes, problem
from geo import P, S, dist, tri

t = sp.symbols("t")


def hits(p, u, o, r2):
    """Расстояния со знаком от p вдоль единичного u до окружности с центром o и квадратом радиуса r2."""
    q = p + u * t - o
    return sorted(sp.solve(sp.expand(q.dot(q) - r2), t))


@notes("ge-power")
def _():
    u = P(S(3) / 5, S(4) / 5)
    a, b = hits(P(0, 0), P(1, 0), P(0, 5), 49)
    c, d = hits(P(0, 0), u, P(0, 5), 49)
    assert sp.simplify(a * b) == sp.simplify(c * d) == -24
    assert 3 * 8 == 4 * 6 and 4 * 9 == 3 * 12 == 6 ** 2 and 36 == 2 * (20 - 2)
    # приёмы
    assert 2 * (2 + 6) == 4 ** 2 and (6 - 4) * (6 + 4) == 5 * 4
    assert (5 - 3) * (5 + 3) == 4 ** 2
    assert [(x, 40 // x) for x in range(1, 7) if 40 % x == 0 and 40 // x < 10] == [(5, 8)]
    A, B, C = tri(3, 8, 7)
    assert 8 - 2 * A[0] == 5


@problem("ge-power-1")
def _():
    # окружность через A(-4,0), B(9,0), C(0,3), CD вдоль оси y
    o = sp.symbols("k")
    k = sp.solve((S(13) / 2) ** 2 + o ** 2 - (S(5) / 2) ** 2 - (3 - o) ** 2, o)[0]
    lo, hi = hits(P(0, 0), P(0, 1), P(S(5) / 2, k), (S(13) / 2) ** 2 + k ** 2)
    return hi - lo


@problem("ge-power-2")
def _():
    # центр (8 + m, 1), r^2 = m^2 + 1, касательная: OP^2 - r^2 = 144
    m = sp.symbols("m", positive=True)
    return 2 * sp.solve((8 + m) ** 2 + 1 - m ** 2 - 1 - 144, m)[0]


@problem("ge-power-3")
def _():
    # хорда на расстоянии h от центра: P в точке (s, h), s^2 + h^2 = 25
    s, half = sp.symbols("s half", positive=True)
    sol = sp.solve([half ** 2 - (49 - (25 - s ** 2)), 3 * (half - s) - 2 * (half + s)], [s, half], dict=True)
    return 2 * sol[0][half]


@problem("ge-power-4")
def _():
    r = sp.symbols("r", positive=True)
    return sp.solve(8 ** 2 + (r - 4) ** 2 - r ** 2, r)[0]


@problem("ge-power-5")
def _():
    x = sp.symbols("x", positive=True)
    # центр (11, 0): AB диаметр 14; C и D = 2C на окружности
    cx = sp.symbols("cx")
    y2 = 49 - (cx - 11) ** 2
    c = sp.solve((2 * cx - 11) ** 2 + 4 * y2 - 49, cx)[0]
    return sp.sqrt(c ** 2 + y2.subs(cx, c))


@problem("ge-power-6")
def _():
    y = sp.symbols("y")
    y0 = sp.solve(4 ** 2 + y ** 2 - (8 - y) ** 2, y)[0]
    return 8 - y0


@problem("ge-power-7")
def _():
    good = []
    for bc in range(6, 27):
        A, B, C = tri(11, bc, 16)
        bx = 2 * A[0]
        if 0 < bx < bc and bx == int(bx):
            good.append(bc)
    assert len(good) == 1
    return good[0]
