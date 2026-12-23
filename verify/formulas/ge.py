"""Геометрия: формула сверяется на случайных фигурах в координатах, ответ примера точный."""
from itertools import product as cart
from math import acos, asin, atan2, comb, cos, degrees, dist, gcd, hypot, isclose, pi, radians, sin, sqrt, tan
from random import Random

import sympy as sp

from formula import formula

R, Q, S = range, sp.Rational, sp.sqrt
rng = Random(7)
U = rng.uniform
eq = lambda x, y: isclose(x, y, rel_tol=1e-7, abs_tol=1e-7)


def f(key, answer, check):
    formula("ge-" + key, answer, check)


def cross(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def ang(a, v, b):
    u, w = (a[0] - v[0], a[1] - v[1]), (b[0] - v[0], b[1] - v[1])
    return degrees(acos(max(-1, min(1, (u[0] * w[0] + u[1] * w[1]) / hypot(*u) / hypot(*w)))))


area = lambda a, b, c: abs(cross(a, b, c)) / 2
mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
lerp = lambda a, b, t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
foot = lambda p, a, b: lerp(a, b, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2)
on = lambda deg, r=1.0: (r * cos(radians(deg)), r * sin(radians(deg)))


def meet(a, b, c, d):
    t = cross(a, c, d) / (cross(a, c, d) - cross(b, c, d))
    return lerp(a, b, t)


def rnd_tri():
    while True:
        t = [(U(-5, 5), U(-5, 5)) for _ in R(3)]
        if area(*t) > 1:
            return t


T = [rnd_tri() for _ in R(200)]
tri = lambda g: lambda: all(g(*t) for t in T)
sides = lambda A, B, C: (dist(B, C), dist(A, C), dist(A, B))


def circum(A, B, C):
    x, y = sp.symbols("x y")
    d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]))
    q = [p[0] ** 2 + p[1] ** 2 for p in (A, B, C)]
    return ((q[0] * (B[1] - C[1]) + q[1] * (C[1] - A[1]) + q[2] * (A[1] - B[1])) / d,
            (q[0] * (C[0] - B[0]) + q[1] * (A[0] - C[0]) + q[2] * (B[0] - A[0])) / d)


def incenter(A, B, C):
    a, b, c = sides(A, B, C)
    return tuple((a * A[i] + b * B[i] + c * C[i]) / (a + b + c) for i in (0, 1))


def simpson(g, a, b, n=2000):
    h = (b - a) / n
    return h / 3 * (g(a) + g(b) + 4 * sum(g(a + i * h) for i in R(1, n, 2)) + 2 * sum(g(a + i * h) for i in R(2, n, 2)))


# --- углы и подобие
f("angle-sum", 70, tri(lambda A, B, C: eq(ang(B, A, C) + ang(A, B, C) + ang(A, C, B), 180)))
f("exterior", 110, tri(lambda A, B, C: eq(ang(C, B, lerp(A, B, 2)), ang(B, A, C) + ang(A, C, B))))
f("triangle-ineq", sum(abs(5 - 8) < c < 13 for c in R(1, 40)), tri(lambda A, B, C: abs(sides(A, B, C)[0] - sides(A, B, C)[1]) < sides(A, B, C)[2] < sides(A, B, C)[0] + sides(A, B, C)[1]))


def turned(t, k, deg):
    c, s = cos(radians(deg)), sin(radians(deg))
    return [(k * (c * x - s * y) + 3, k * (s * x + c * y) - 1) for x, y in t]


f("similar", Q(9, Q(6, 4)), tri(lambda A, B, C: all(eq(p / q, 2.7) for p, q in zip(sides(*turned((A, B, C), 2.7, 40)), sides(A, B, C)))))
f("similar-area", 9, tri(lambda A, B, C: eq(area(*turned((A, B, C), 2.7, 40)) / area(A, B, C), 2.7 ** 2)))
f("midline", 7, tri(lambda A, B, C: eq(dist(mid(A, B), mid(A, C)), dist(B, C) / 2)))

# --- прямоугольный треугольник: прямой угол в начале, катеты на осях
RT = [(U(1, 9), U(1, 9)) for _ in R(100)]
f("pythagoras", S(5 ** 2 + 12 ** 2), lambda: all(eq(a * a + b * b, dist((0, a), (b, 0)) ** 2) for a, b in RT))
f("triples", 17, lambda: all((m * m - n * n) ** 2 + (2 * m * n) ** 2 == (m * m + n * n) ** 2 for m in R(2, 30) for n in R(1, m)) and all(a * a + b * b == c * c for a, b, c in ((3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25))))
f("t45", 5 * S(2), lambda: eq(ang((0, 0), (3, 0), (0, 3)), 45) and eq(dist((3, 0), (0, 3)), 3 * sqrt(2)))
f("t30", 8, lambda: eq(ang((0, 0), (2 * sqrt(3), 0), (0, 2)), 30) and eq(dist((2 * sqrt(3), 0), (0, 2)), 4))


def altitude(a, b):
    A, B, O = (0, a), (b, 0), (0, 0)
    H = foot(O, A, B)
    h = dist(O, H)
    return eq(h, a * b / dist(A, B)) and eq(h * h, dist(A, H) * dist(H, B))


f("right-altitude", Q(48, 10), lambda: all(altitude(*t) for t in RT))
f("right-median", 5, lambda: all(eq(dist((0, 0), (b / 2, a / 2)), hypot(a, b) / 2) for a, b in RT))

# --- площади
heron = lambda a, b, c: sp.sqrt(Q(a + b + c, 2) * Q(b + c - a, 2) * Q(a + c - b, 2) * Q(a + b - c, 2))
f("tri-area", 30, tri(lambda A, B, C: eq(area(A, B, C), dist(A, B) * dist(C, foot(C, A, B)) / 2)))


def heron_ok(A, B, C):
    a, b, c = sides(A, B, C)
    p = (a + b + c) / 2
    return eq(area(A, B, C), sqrt(p * (p - a) * (p - b) * (p - c)))


f("heron", heron(13, 14, 15), tri(heron_ok))


def inr_ok(A, B, C):
    I = incenter(A, B, C)
    rs = [dist(I, foot(I, *s)) for s in ((A, B), (B, C), (C, A))]
    return eq(rs[0], rs[1]) and eq(rs[1], rs[2]) and eq(area(A, B, C), sum(sides(A, B, C)) / 2 * rs[0])


f("inradius", heron(3, 4, 5) / 6, tri(inr_ok))


def circ_ok(A, B, C):
    O = circum(A, B, C)
    a, b, c = sides(A, B, C)
    return eq(dist(O, A), dist(O, B)) and eq(dist(O, B), dist(O, C)) and eq(area(A, B, C), a * b * c / 4 / dist(O, A))


f("circumradius", 13 * 14 * 15 / (4 * heron(13, 14, 15)), tri(circ_ok))
f("equilateral", heron(6, 6, 6), lambda: eq(area((0, 0), (1, 0), on(60)), sqrt(3) / 4) and eq(on(60)[1], sqrt(3) / 2) and eq(dist((1, 0), on(60)), 1))
f("same-height", 8, tri(lambda A, B, C: eq(area(A, lerp(A, B, .3), C) / area(lerp(A, B, .3), B, C), .3 / .7)))
f("parallelogram", 40, tri(lambda A, B, C: eq(2 * area(A, B, C), dist(A, B) * dist(C, foot(C, A, B)))))
f("trapezoid", 32, lambda: all(eq(area((0, 0), (b, 0), (x + a, h)) + area((0, 0), (x + a, h), (x, h)), (a + b) / 2 * h) for a, b, h, x in [(U(1, 5), U(1, 9), U(1, 5), U(0, 3)) for _ in R(50)]))
f("rhombus", 24, lambda: all(eq(2 * area((-p, 0), (p, 0), (0, q)), 2 * p * 2 * q / 2) for p, q in RT))


def bis_ok(A, B, C):
    D = meet(C, incenter(A, B, C), A, B)
    return eq(ang(A, C, D), ang(D, C, B)) and eq(dist(A, D) / dist(D, B), dist(A, C) / dist(B, C))


f("bisector", 4, tri(bis_ok))


def bislen_ok(A, B, C):
    a, b, c = sides(A, B, C)
    D = lerp(B, C, c / (b + c))
    return eq(ang(B, A, D), ang(D, A, C)) and eq(dist(A, D) ** 2, b * c - dist(B, D) * dist(D, C))


f("bisector-length", S(30), tri(bislen_ok))


def cen_ok(A, B, C):
    G = meet(A, mid(B, C), B, mid(A, C))
    return eq(dist(A, G), 2 * dist(G, mid(B, C))) and eq(cross(C, mid(A, B), G), 0)


f("centroid", 8, tri(cen_ok))

# --- окружность
ngon = lambda r, n=20000: (2 * n * r * sin(pi / n), n * r * r * sin(2 * pi / n) / 2)
near = lambda x, y: isclose(x, y, rel_tol=1e-5)
f("circumference", 10 * sp.pi, lambda: all(near(ngon(r)[0], 2 * pi * r) for r in (1, 2.5, 7)))
f("disk", 25 * sp.pi, lambda: all(near(ngon(r)[1], pi * r * r) for r in (1, 2.5, 7)))


def arc_ok(r, a):
    p = [on(a * i / 5000, r) for i in R(5001)]
    return near(sum(dist(u, v) for u, v in zip(p, p[1:])), a / 360 * 2 * pi * r) and near(sum(area((0, 0), u, v) for u, v in zip(p, p[1:])), a / 360 * pi * r * r)


f("arc", 6 * sp.pi, lambda: all(arc_ok(r, a) for r, a in ((6, 60), (2, 215), (5, 90))))
f("inscribed", 40, lambda: all(eq(ang(on(0), on(U(a + 5, 355)), on(a)), a / 2) for a in R(10, 340, 10)))
quads = [sorted(U(0, 360) for _ in R(4)) for _ in R(300)]
quads = [q for q in quads if min(q[1] - q[0], q[2] - q[1], q[3] - q[2], 360 + q[0] - q[3]) > 8]


def chord_ok(a, b, c, d):
    P = meet(on(a), on(c), on(b), on(d))
    A, B, C, D = map(on, (a, b, c, d))
    return eq(ang(A, P, B), ((b - a) + (d - c)) / 2) and eq(dist(P, A) * dist(P, C), dist(P, B) * dist(P, D))


def secant_ok(a, b, c, d):
    """Прямые AD и BC: ближняя дуга AB или CD, дальняя другая."""
    x, y = max(b - a, d - c), min(b - a, d - c)
    if x - y < 4:
        return True
    A, B, C, D = map(on, (a, b, c, d))
    P = meet(A, D, B, C)
    return eq(ang(A, P, B), (x - y) / 2) and eq(dist(P, A) * dist(P, D), dist(P, B) * dist(P, C))


f("chord-angle", 60, lambda: all(chord_ok(*q) for q in quads))
f("secant-angle", 30, lambda: all(secant_ok(*q) for q in quads))
f("chord", 2 * S(5 ** 2 - 3 ** 2), lambda: all(eq(dist(on(0, r), on(a, r)), 2 * sqrt(r * r - dist((0, 0), mid(on(0, r), on(a, r))) ** 2)) for r in (1, 3) for a in R(5, 180, 9)))


def tan_ok(r, d):
    t = degrees(acos(r / d))
    A, B, P = on(t, r), on(-t, r), (d, 0)
    return eq(ang((0, 0), A, P), 90) and eq(dist(P, A), dist(P, B)) and eq(dist(P, A) ** 2, d * d - r * r)


f("tangents", S(13 ** 2 - 5 ** 2), lambda: all(tan_ok(r, r + U(.5, 9)) for r in (1, 2, 5) for _ in R(20)))
f("cyclic", 105, lambda: all(eq(ang(on(d), on(a), on(b)) + ang(on(b), on(c), on(d)), 180) for a, b, c, d in quads))
f("ptolemy", 5, lambda: all(eq(dist(on(a), on(c)) * dist(on(b), on(d)), dist(on(a), on(b)) * dist(on(c), on(d)) + dist(on(b), on(c)) * dist(on(d), on(a))) for a, b, c, d in quads))
f("chords", 6, lambda: all(chord_ok(*q) for q in quads))
f("secants", 12, lambda: all(secant_ok(*q) for q in quads))


def tansec_ok(d, k):
    """Секущая через P = (d, 0) с наклоном k к окружности радиуса 1."""
    x = sorted([(d * k * k - s * sqrt(k * k + 1 - d * d * k * k)) / (k * k + 1) for s in (1, -1)])
    A, B = ((v, k * (v - d)) for v in x)
    return eq(hypot(*A), 1) and eq(dist((d, 0), A) * dist((d, 0), B), d * d - 1)


f("tangent-secant", 6, lambda: all(tansec_ok(d, k) for d in (1.5, 2, 3) for k in (0, .1, .3)))

# --- многоугольники
reg = lambda n, i: on(360 * i / n)
f("polygon-sum", 720, lambda: all(eq(sum(ang(reg(n, i - 1), reg(n, i), reg(n, i + 1)) for i in R(n)), 180 * (n - 2)) for n in R(3, 20)) and all(eq(sum(ang(on(q[i - 1]), on(q[i]), on(q[(i + 1) % 4])) for i in R(4)), 360) for q in quads))
f("regular-angle", 108, lambda: all(eq(ang(reg(n, 0), reg(n, 1), reg(n, 2)), 180 - 360 / n) for n in R(3, 20)))
f("hexagon", 6 * S(3), lambda: eq(6 * area((0, 0), on(0, 2), on(60, 2)), 3 * 4 * sqrt(3) / 2) and eq(dist(on(0, 2), on(60, 2)), 2))

# --- координаты
f("distance", S(9 + 16), lambda: eq(dist((1, 2), (4, 6)), 5))
f("midpoint", 4, tri(lambda A, B, C: eq(dist(A, mid(A, B)), dist(B, mid(A, B))) and eq(cross(A, B, mid(A, B)), 0)))
f("slope", 3, tri(lambda A, B, C: eq(tan(atan2(B[1] - A[1], B[0] - A[0])), (B[1] - A[1]) / (B[0] - A[0]))))
f("line", 3, lambda: all(eq(cross((0, b), (1, k + b), (x, k * x + b)), 0) for k, b, x in [(U(-5, 5), U(-5, 5), U(-9, 9)) for _ in R(50)]))
f("perpendicular", Q(-1, 2), lambda: all(eq(ang((1, k), (0, 0), (1, -1 / k)), 90) for k in (.2, 1, 2, -3)))
f("circle-eq", 5, lambda: all(eq((on(t, 3)[0] + 2 - 2) ** 2 + (on(t, 3)[1] - 1 + 1) ** 2, 9) for t in R(0, 360, 7)) and all(eq(x * x + y * y - 6 * x, 16) for x, y in [(3 + on(t, 5)[0], on(t, 5)[1]) for t in R(0, 360, 7)]))
f("point-line", 2, tri(lambda A, B, C: eq(dist(C, foot(C, A, B)), abs((B[1] - A[1]) * C[0] + (A[0] - B[0]) * C[1] + (B[0] - A[0]) * A[1] - (B[1] - A[1]) * A[0]) / hypot(B[1] - A[1], A[0] - B[0]))))
f("shoelace", Q(4 * 5 - 2 * 1, 2), tri(lambda A, B, C: heron_ok(A, B, C) and eq(area(A, B, C), abs(A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])) / 2)))


def pick_ok(A, B, C):
    s2 = abs(cross(A, B, C))
    if not s2:
        return True
    pts = list(cart(R(7), R(7)))
    in_ = lambda p: [cross(A, B, p), cross(B, C, p), cross(C, A, p)]
    edge = inner = 0
    for p in pts:
        v = in_(p)
        if all(q > 0 for q in v) or all(q < 0 for q in v):
            inner += 1
        elif all(q >= 0 for q in v) or all(q <= 0 for q in v):
            edge += 1
    return Q(s2, 2) == inner + Q(edge, 2) - 1


f("pick", 6, lambda: all(pick_ok(*[(rng.randint(0, 6), rng.randint(0, 6)) for _ in R(3)]) for _ in R(150)))

# --- тела: объём через сечения, поверхность через приближение многогранниками
f("box", len(list(cart(R(2), R(3), R(5)))), lambda: all(len(list(cart(R(a), R(b), R(c)))) == a * b * c for a in R(1, 5) for b in R(1, 5) for c in R(1, 5)))
f("box-diagonal", S(4 + 9 + 36), lambda: eq(dist((0, 0, 0), (2, 3, 6)), 7))
f("prism", 45 * sp.pi, lambda: eq(simpson(lambda z: pi * 9, 0, 5), 45 * pi))
f("pyramid", 12 * sp.pi, lambda: eq(simpson(lambda z: pi * (3 * (1 - z / 4)) ** 2, 0, 4), 12 * pi) and eq(simpson(lambda z: 7 * (1 - z / 5) ** 2, 0, 5), 7 * 5 / 3))
f("sphere", 36 * sp.pi, lambda: all(eq(simpson(lambda z: pi * (r * r - z * z), -r, r), 4 / 3 * pi * r ** 3) for r in (1, 3, 4.5)))
f("similar-volume", 8, lambda: eq(simpson(lambda z: pi * (4 - z * z), -2, 2) / simpson(lambda z: pi * (1 - z * z), -1, 1), 8))
f("euler", 8 - 12 + 6, lambda: all(v - e + g == 2 for v, e, g in ((4, 6, 4), (6, 12, 8), (12, 30, 20), (20, 30, 12), *((2 * n, 3 * n, n + 2) for n in R(3, 9)), *((n + 1, 2 * n, n + 1) for n in R(3, 9)))))
f("box-surface", 2 * (6 + 15 + 10), lambda: sum(1 for x, y, z in cart(R(2), R(3), R(5)) for d in cart((-1, 0, 1), repeat=3) if sum(map(abs, d)) == 1 and not (0 <= x + d[0] < 2 and 0 <= y + d[1] < 3 and 0 <= z + d[2] < 5)) == 62)


def cone(r, h, n=20000):
    slant = hypot(h, r * cos(pi / n))
    return ngon(r, n)[1] + ngon(r, n)[0] * slant / 2


f("cylinder-surface", 48 * sp.pi, lambda: near(2 * ngon(3)[1] + ngon(3)[0] * 5, 48 * pi))
f("cone-surface", 24 * sp.pi, lambda: near(cone(3, 4), 24 * pi) and near(cone(2, 7), pi * 4 + pi * 2 * hypot(2, 7)))
# шар: пояса между параллелями как боковые поверхности усечённых конусов
f("sphere-surface", 36 * sp.pi, lambda: near(sum(pi * (3 * sin(pi * i / 5000) + 3 * sin(pi * (i + 1) / 5000)) * dist(on(180 * i / 5000, 3), on(180 * (i + 1) / 5000, 3)) for i in R(5000)), 36 * pi))

# --- тригонометрия
f("sin-cos", Q(3, 5), lambda: all(eq(sin(radians(ang((0, 0), (b, 0), (0, a)))), a / hypot(a, b)) and eq(cos(radians(ang((0, 0), (b, 0), (0, a)))), b / hypot(a, b)) and eq(tan(radians(ang((0, 0), (b, 0), (0, a)))), a / b) for a, b in RT))
f("trig-one", Q(4, 5), lambda: all(eq(sin(t) ** 2 + cos(t) ** 2, 1) for t in R(50)))
f("area-sin", 12, tri(lambda A, B, C: eq(area(A, B, C), sides(A, B, C)[0] * sides(A, B, C)[1] * sin(radians(ang(A, C, B))) / 2)))


def cos_ok(A, B, C):
    a, b, c = sides(A, B, C)
    return eq(c * c, a * a + b * b - 2 * a * b * cos(radians(ang(A, C, B))))


f("law-cos", S(25 + 64 - 2 * 5 * 8 * Q(1, 2)), tri(cos_ok))


def sin_ok(A, B, C):
    a, b, c = sides(A, B, C)
    r2 = 2 * dist(circum(A, B, C), A)
    return eq(a / sin(radians(ang(B, A, C))), r2) and eq(b / sin(radians(ang(A, B, C))), r2)


f("law-sin", 6, tri(sin_ok))
