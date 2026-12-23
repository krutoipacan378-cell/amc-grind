"""Точные координаты для проверки геометрии: точки это столбцы sympy."""
import sympy as sp

S = sp.Rational


def P(*xs):
    return sp.Matrix([sp.sympify(x) for x in xs])


def dist(a, b):
    return sp.sqrtdenest(sp.sqrt(sp.simplify(sum((x - y) ** 2 for x, y in zip(a, b)))))


def area(*pts):
    """Площадь многоугольника на плоскости по порядку вершин."""
    s = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
    return sp.simplify(sp.Abs(s) / 2)


def tri(ab, bc, ca):
    """Вершины A, B, C треугольника с данными сторонами: B в нуле, C на оси x."""
    x = (sp.sympify(ab) ** 2 + sp.sympify(bc) ** 2 - sp.sympify(ca) ** 2) / (2 * sp.sympify(bc))
    y2 = sp.simplify(sp.sympify(ab) ** 2 - x ** 2)
    assert y2 > 0, "такого треугольника нет"
    return P(x, sp.sqrt(y2)), P(0, 0), P(bc, 0)


def meet(a, b, c, d):
    """Точка пересечения прямых ab и cd."""
    s, t = sp.symbols("s_ t_")
    e = (a + (b - a) * s) - (c + (d - c) * t)
    r = sp.solve(list(e), [s, t], dict=True)[0]
    return (a + (b - a) * r[s]).applyfunc(sp.simplify)


def foot(p, a, b):
    """Основание перпендикуляра из p на прямую ab."""
    u = b - a
    return (a + u * (p - a).dot(u) / u.dot(u)).applyfunc(sp.simplify)


def bis(a, b, c):
    """Точка, где биссектриса угла a пересекает bc: направление это сумма единичных векторов."""
    u = (b - a) / dist(a, b) + (c - a) / dist(a, c)
    return meet(a, a + u, b, c)


def angle(a, b, c):
    """Угол при вершине b в радианах."""
    u, v = a - b, c - b
    return sp.acos(sp.simplify(u.dot(v) / (dist(a, b) * dist(c, b))))


def circumradius(a, b, c):
    x, y = sp.symbols("x_ y_")
    d2 = lambda p: (x - p[0]) ** 2 + (y - p[1]) ** 2
    r = sp.solve([sp.expand(d2(a) - d2(b)), sp.expand(d2(a) - d2(c))], [x, y])
    return dist(P(r[x], r[y]), a)


def volume(a, b, c, d):
    """Объём тетраэдра."""
    return sp.simplify(sp.Abs(sp.Matrix.hstack(b - a, c - a, d - a).det()) / 6)
