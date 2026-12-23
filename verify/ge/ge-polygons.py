import sympy as sp

from amc import notes, problem
from geo import P, S, angle, area, dist


def turn(sides, step):
    """Ломаная с данными сторонами, поворот на step градусов после каждой."""
    p, out = P(0, 0), []
    for i, s in enumerate(sides):
        out.append(p)
        a = sp.rad(step * i)
        p = (p + P(sp.cos(a), sp.sin(a)) * s).applyfunc(sp.simplify)
    return out, p


def regular(n, a):
    pts, end = turn([a] * n, S(360, n))
    assert all(abs(sp.N(v)) < 1e-12 for v in end)
    return pts


@notes("ge-polygons")
def _():
    assert 180 * 3 == 540 and 180 - 360 / 8 == 135
    assert [180 - 360 / n for n in (5, 6, 12)] == [108, 120, 150]
    assert sum(1 for i in range(7) for j in range(i) if (i - j) % 7 not in (1, 6)) == 14
    h = regular(6, 2)
    assert sp.simplify(area(*h) - 6 * sp.sqrt(3)) == 0
    assert dist(h[0], h[3]) == 4 and dist(h[0], h[2]) == 2 * sp.sqrt(3)
    o = regular(8, 4)
    assert sp.simplify(max(p[0] for p in o) - min(p[0] for p in o) - 4 - 4 * sp.sqrt(2)) == 0
    _, end = turn([1, 6, 2, 4, 3, 5], 60)
    assert end == P(0, 0)
    # приёмы
    assert 360 / (180 - 156) == 15 and 360 - 120 - 90 == 150
    assert sp.simplify(area(h[0], h[2], h[4]) / area(*h)) == S(1) / 2
    assert 540 - 500 == 40
    assert sp.simplify(area(*regular(8, sp.sqrt(2))) - 4 - 4 * sp.sqrt(2)) == 0


@problem("ge-polygons-1")
def _():
    return next(n for n in range(3, 500) if S(180 * (n - 2), n) == 8 * S(360, n))


@problem("ge-polygons-2")
def _():
    p = [sp.Matrix([sp.N(v, 40) for v in q]) for q in regular(5, 1)]  # A, B, C, D, E против часовой, AB вдоль оси x
    v = sp.deg(angle(p[0], p[4], P(0, -1))).evalf(30)
    assert abs(v - round(v)) < 1e-15
    return int(round(v))


@problem("ge-polygons-3")
def _():
    h = regular(6, 2)
    m = [(a + b) / 2 for a, b in zip(h, h[1:] + h[:1])]
    return sp.simplify(area(*m) / area(*h))


@problem("ge-polygons-4")
def _():
    good = []
    for e in range(1, 30):
        for f in range(1, 30):
            # точные векторы в базисе 1 и w = exp(60 град): 1, w, w-1, -1, -w, 1-w
            s = [2, 5, 3, 4, e, f]
            if s[0] - s[2] - s[3] + s[5] == 0 and s[1] + s[2] - s[4] - s[5] == 0:
                good.append(sum(s))
    assert len(good) == 1
    return good[0]


@problem("ge-polygons-5")
def _():
    o = regular(8, 2)
    return area(o[0], o[1], o[4], o[5])


@problem("ge-polygons-6")
def _():
    ns = [n for n in range(3, 100) if 0 < 180 * (n - 2) - 1000 < 180]
    assert len(ns) == 1
    return sum(1 for i in range(ns[0]) for j in range(i) if (i - j) % ns[0] not in (1, ns[0] - 1))


@problem("ge-polygons-7")
def _():
    return sp.nsimplify(sp.radsimp(sp.simplify(area(*regular(12, 2)))))
