from itertools import product

import sympy as sp

from amc import notes, problem
from geo import P, S, dist


def exposed(cubes):
    """Сколько единичных граней снаружи."""
    c, d = set(cubes), [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
    return sum((x + i, y + j, z + k) not in c for x, y, z in c for i, j, k in d)


def painted(n, faces):
    return sum(sum((v == 0) + (v == m - 1) for v, m in zip(p, n)) == faces for p in product(*map(range, n)))


def box(*n):
    return product(*map(range, n))


@notes("ge-surfaces")
def _():
    assert exposed(box(2, 3, 5)) == 62 and 6 * 16 == 96
    assert exposed(box(1, 1, 2)) == 10
    assert [painted((4, 4, 4), k) for k in (3, 2, 1, 0)] == [8, 24, 24, 8]
    assert 2 * 3 * 5 + 2 * 9 == 48 and 3 * 5 + 9 == 24 and 4 * 9 == 36
    assert sp.sqrt(25 - 9) == 4
    # приёмы
    assert dist(P(0, 0), P(1, 2)) == sp.sqrt(5)
    assert exposed([(0, 0, 0), (1, 0, 0), (0, 1, 0)]) == 14
    # пирамида с рёбрами 2 существует
    q = [P(0, 0, 0), P(2, 0, 0), P(1, sp.sqrt(3), 0), P(1, sp.sqrt(3) / 3, 2 * sp.sqrt(6) / 3)]
    assert all(dist(a, b) == 2 for i, a in enumerate(q) for b in q[:i])
    assert q[3][2] == 2 * sp.sqrt(6) / 3
    assert sp.sqrt(64 - 16) == 4 * sp.sqrt(3)
    assert dist(P(3, 0), P(0, 3)) == 3 * sp.sqrt(2)


@problem("ge-surfaces-1")
def _():
    return exposed(box(1, 2, 3)) * 2 ** 2


@problem("ge-surfaces-2")
def _():
    return painted((4, 5, 6), 2)


@problem("ge-surfaces-3")
def _():
    # длина винтовой линии интегралом
    t, r = sp.symbols("t r", positive=True)
    r = 8 / (2 * sp.pi)
    c = sp.Matrix([r * sp.cos(4 * sp.pi * t), r * sp.sin(4 * sp.pi * t), 12 * t])
    v = c.diff(t)
    return sp.integrate(sp.sqrt(sp.simplify(v.dot(v))), (t, 0, 1))


@problem("ge-surfaces-4")
def _():
    # площадь сектора равна площади стенки pi r l
    r = sp.symbols("r", positive=True)
    r0 = sp.solve(sp.pi * r * 10 - S(216, 360) * sp.pi * 100, r)[0]
    z = sp.symbols("z")
    h = sp.sqrt(100 - r0 ** 2)
    return sp.integrate(sp.pi * (r0 * z / h) ** 2, (z, 0, h))


@problem("ge-surfaces-5")
def _():
    # середины рёбер в плоскости x + y + z = 6, площадь через векторное произведение
    ring = [P(2, 0, 4), P(0, 2, 4), P(0, 4, 2), P(2, 4, 0), P(4, 2, 0), P(4, 0, 2)]
    s = sp.zeros(3, 1)
    for a, b in zip(ring, ring[1:] + ring[:1]):
        s += a.cross(b)
    return sp.sqrt(s.dot(s)) / 2


@problem("ge-surfaces-6")
def _():
    # путь через точку t на общем ребре двух граней, минимум по t для каждого ребра
    t = sp.symbols("t", positive=True)
    best = []
    for a, b, c in [(3, 4, 5), (4, 3, 5), (5, 3, 4)]:
        f = sp.sqrt(t ** 2 + b ** 2) + sp.sqrt((a - t) ** 2 + c ** 2)
        best += [sp.sqrtdenest(sp.simplify(f.subs(t, r))) for r in sp.solve(sp.diff(f, t), t)]
    return min(best, key=sp.N)


@problem("ge-surfaces-7")
def _():
    z = sp.symbols("z", positive=True)
    z0 = sp.solve(1 + 1 + (z - 1) ** 2 - 4, z)
    return max(z0) + 1
