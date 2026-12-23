import sympy as sp

from amc import notes, problem
from geo import P, S, angle, area, dist, tri


def on(deg, r=1):
    return P(r * sp.cos(sp.rad(deg)), r * sp.sin(sp.rad(deg)))


def degrees(a, b, c):
    """Угол abc в градусах, целый: считаем с 30 знаками и проверяем, что вышло целое."""
    v = sp.deg(angle(*(sp.Matrix([sp.N(x, 40) for x in p]) for p in (a, b, c)))).evalf(30)
    assert abs(v - round(v)) < 1e-15, v
    return int(round(v))


@notes("ge-circles")
def _():
    assert degrees(on(220), on(80), on(320)) == 50
    assert degrees(on(180), on(100), on(0)) == 90 and 90 - 25 == 65
    assert (100 + 40) / 2 == 70 and (100 - 40) / 2 == 30
    assert 13 ** 2 - 5 ** 2 == 12 ** 2 and S(5 + 6 + 7) / 2 - 6 == 3
    assert 180 - 70 == 110 and 180 - 95 == 85
    assert 2 * sp.sqrt(25 - 9) == 8
    assert S(60, 360) * 12 == 2 and S(60, 360) * 36 == 6
    # приёмы
    assert 180 - 2 * 20 == 140 and 80 + 120 + 160 == 360
    assert sp.sqrt(5 ** 2 - 3 ** 2) == 4
    assert S(90, 360) * 4 == 1 and area(P(0, 0), P(2, 0), P(0, 2)) == 2


@problem("ge-circles-1")
def _():
    A, B, O = P(-1, 0), P(1, 0), P(0, 0)
    good = [d for d in range(1, 180) if abs(float(sp.deg(angle(A, B, P(sp.N(sp.cos(sp.rad(d)), 30), sp.N(sp.sin(sp.rad(d)), 30))))) - 35) < 1e-9]
    return degrees(A, O, on(good[0]))


@problem("ge-circles-2")
def _():
    # центр вписанной окружности как точка, равноудалённая от сторон: взвешенное среднее вершин
    A, B, C = tri(9, 11, 12)
    I = (A * 11 + B * 12 + C * 9) / 32
    u = (A - B) / 9
    return sp.simplify((I - B).dot(u))


@problem("ge-circles-3")
def _():
    good = [360 - 12 * x for x in range(1, 60) if 2 * x + 7 * x == 180 and 3 * x + (360 - 12 * x) == 180]
    return good[0]


@problem("ge-circles-4")
def _():
    # интеграл по y: от дуги до касательной, половина области
    x = sp.symbols("x", positive=True)
    # касательная через (3, 3 sqrt 3) и (12, 0)
    top = sp.sqrt(3) * (12 - x) / 3
    return sp.simplify(2 * (sp.integrate(top, (x, 3, 12)) - sp.integrate(sp.sqrt(36 - x ** 2), (x, 3, 6))))


@problem("ge-circles-5")
def _():
    # симметричное положение: дуга BD = 110, дуга AC = y
    for y in range(1, 110):
        A, B, C, D = on(180 - S(y) / 2), on(55), on(180 + S(y) / 2), on(-55)
        a, b, c, d = (sp.Matrix([sp.N(v, 30) for v in p]) for p in (A, B, C, D))
        s1, s2 = (b - a), (d - a)
        if abs(2 * float(sp.deg(sp.atan2(s1[1], s1[0]))) - 35) < 1e-9:
            return round(float(2 * sp.deg(sp.atan2(-s2[1], s2[0]))), 9).as_integer_ratio()[0]


@problem("ge-circles-6")
def _():
    r = sp.symbols("r", positive=True)
    return next(v for v in range(12, 100) if sp.sqrt(v * v - 25) + sp.sqrt(v * v - 144) == 17)


@problem("ge-circles-7")
def _():
    x, t = sp.symbols("x t", positive=True)
    sol = sp.solve([x ** 2 + (9 - t) ** 2 - (9 + t) ** 2, (12 - x) ** 2 + (4 - t) ** 2 - (4 + t) ** 2], [x, t], dict=True)
    return next(s[t] for s in sol if s[x] < 12)
