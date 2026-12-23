import sympy as sp

from amc import notes, problem
from geo import P, S, angle, area, dist, meet, tri


@notes("ge-similarity")
def _():
    assert 180 - 2 * 70 == 40 and 40 + 70 == 110
    assert sum(1 for c in range(1, 50) if abs(5 - 8) < c < 13) == 9
    assert S(9) * 4 / 6 == 6 and S(9) * 2 / 6 == 3
    A, B, C = tri(8, 12, 10)
    mid = [(A + B) / 2, (B + C) / 2, (C + A) / 2]
    assert sorted([dist(mid[0], mid[1]), dist(mid[1], mid[2]), dist(mid[2], mid[0])]) == [4, 5, 6]
    A, B, C, D = P(1, 4), P(4, 4), P(6, 0), P(0, 0)
    E = meet(A, C, B, D)
    assert dist(C, E) / dist(A, E) == 2
    # приёмы
    x = 36
    assert x + 2 * x + 2 * x == 180
    assert 4 ** 2 == 2 * 8 and S(6) * sp.sqrt(S(25) / 9) == 10
    s = sp.symbols("s")
    assert sp.solve(s / 10 - (15 - s) / 15, s) == [6]
    A, B, C, D = P(0, 1), P(1, 1), P(2, 0), P(0, 0)
    E = meet(A, C, B, D)
    u = area(A, B, E)
    assert [area(B, C, E) / u, area(C, D, E) / u, area(D, A, E) / u] == [2, 4, 2]


@problem("ge-similarity-1")
def _():
    # BC = 1, углы при основании 70; D на CA на расстоянии 2cos70 от C, тогда BD = BC
    r = sp.rad(70)
    B, C, A = P(0, 0), P(1, 0), P(S(1) / 2, sp.tan(r) / 2)
    D = P(1 - 2 * sp.cos(r) ** 2, 2 * sp.cos(r) * sp.sin(r))
    num = lambda q: [sp.N(v, 40) for v in q]
    (ax, ay), (dx, dy) = num(A), num(D)
    assert abs(dx ** 2 + dy ** 2 - 1) < 1e-30 and abs((dx - 1) * ay - dy * (ax - 1)) < 1e-30
    v = sp.deg(sp.atan2(ay, ax) - sp.atan2(dy, dx)).evalf(30)
    assert abs(v - round(v)) < 1e-20
    return round(v)


@problem("ge-similarity-2")
def _():
    x = sp.symbols("x", positive=True)
    B, C = P(10, 0), P(x, 6)  # A в нуле, D(4, 0), E на AC
    E = C * S(4) / 10
    x0 = sp.solve((E[0] - 4) ** 2 + E[1] ** 2 - 36, x)[0]
    return dist(B, C.subs(x, x0))


@problem("ge-similarity-3")
def _():
    return sum(1 for x in range(1, 100) if 7 + 12 > x and 7 + x > 12 and 12 + x > 7 and (19 + x) % 2 == 0)


@problem("ge-similarity-4")
def _():
    s = sp.symbols("s")
    side = sp.solve(s / 12 + s / 6 - 1, s)[0]  # точка (s, s) на прямой x/12 + y/6 = 1
    return area(P(0, 0), P(12, 0), P(0, 6)) - side ** 2


@problem("ge-similarity-5")
def _():
    h = sp.symbols("h", positive=True)
    A, B, C, D = P(1, h), P(5, h), P(6, 0), P(0, 0)
    h0 = sp.solve((4 + 6) * h / 2 - 50, h)[0]
    A, B = A.subs(h, h0), B.subs(h, h0)
    return area(A, B, meet(A, C, B, D))


@problem("ge-similarity-6")
def _():
    # P с барицентрическими координатами (u, v, w): куски площади u^2 T, v^2 T, w^2 T, u + v + w = 1
    T = sp.symbols("T", positive=True)
    return sp.solve(sp.sqrt(4 / T) + sp.sqrt(9 / T) + sp.sqrt(16 / T) - 1, T)[0]


@problem("ge-similarity-7")
def _():
    good = []
    for bc in range(5, 20):  # перебор третьей стороны с проверкой углов в координатах
        A, B, C = tri(8, bc, 12)
        D = P(4, 0)
        if sp.simplify(angle(B, A, D) - angle(A, C, B)) == 0:
            good.append(dist(A, D) + dist(D, C) + 12)
    assert len(good) == 1
    return good[0]
