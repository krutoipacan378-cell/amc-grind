import sympy as sp

from amc import notes, problem
from geo import P, S, dist, volume

x = sp.symbols("x", positive=True)


def solid(section, lo, hi):
    """Объём как интеграл площади сечения на высоте x."""
    return sp.integrate(sp.expand(section), (x, lo, hi))


def cone(r, h):
    return solid(sp.pi * (r * x / h) ** 2, 0, h)


def ball(r):
    return solid(sp.pi * (r ** 2 - (x - r) ** 2), 0, 2 * r)


@notes("ge-volumes")
def _():
    assert 2 * 3 * 5 == 30 and 8 - 12 + 6 == 2
    assert solid(9 * sp.pi, 0, 5) == 45 * sp.pi
    assert cone(S(3), 4) == 12 * sp.pi and ball(3) == 36 * sp.pi
    assert dist(P(0, 0, 0), P(2, 3, 6)) == 7
    assert cone(S(3) / 2, 2) / cone(S(3), 4) == S(1, 8)
    # приёмы
    assert sp.sqrt(2 * 3 * 6) == 6 and S(8, 20) == S(2, 5)
    assert volume(P(0, 0, 0), P(2, 0, 0), P(0, 3, 0), P(0, 0, 4)) == 4
    assert volume(P(0, 0, 0), P(1, 1, 0), P(1, 0, 1), P(0, 1, 1)) == S(1, 3)


@problem("ge-volumes-1")
def _():
    good = [a * b * c for a in range(1, 16) for b in range(1, 16) for c in range(1, 16) if (a * b, a * c, b * c) == (6, 10, 15)]
    return good[0]


@problem("ge-volumes-2")
def _():
    h = sp.symbols("h", positive=True)
    return sp.solve(solid(16 * sp.pi, 0, h) - solid(9 * sp.pi, 0, 16), h)[0]


@problem("ge-volumes-3")
def _():
    a = sp.symbols("a", positive=True)
    return sp.solve(3 * (a / 2) ** 2 - 9, a)[0] ** 3  # вершина (a/2, a/2, a/2) в 3 от центра


@problem("ge-volumes-4")
def _():
    full = solid(sp.pi * x ** 2, 0, 1)
    return solid(sp.pi * x ** 2, S(2, 3), 1) / full


@problem("ge-volumes-5")
def _():
    # считаем сечением: на высоте z от середины квадрат 6 x 6 теряет 4 уголка с катетом z
    return 2 * solid(36 - 4 * x ** 2 / 2, 0, 3)


@problem("ge-volumes-6")
def _():
    r = sp.symbols("r", positive=True)
    # центр (0, r), прямая 8x + 6y - 48 = 0 на расстоянии r
    r0 = sp.solve((48 - 6 * r) - 10 * r, r)[0]
    return ball(r0) / cone(S(6), 8)


@problem("ge-volumes-7")
def _():
    A, B, C, D, s = P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0), P(0, 0, 1)
    whole = volume(s, A, B, C) + volume(s, A, C, D)
    M, N = (s + C) / 2, (s + D) / 2
    # другое разрезание куска: через диагональ AM
    return 96 * (volume(s, A, B, M) + volume(s, A, M, N)) / whole
