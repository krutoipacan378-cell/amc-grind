from itertools import combinations, permutations, product
from math import gcd, lcm

import sympy as sp

from amc import problem, simulate
from geo import P, area, dist, meet

R = sp.Rational
x, y = sp.symbols("x y", real=True)


@problem("mock-3-1")
def _():
    return (1 + 2 * 3) ** 2 - (1 * 2 + 3) ** 2


@problem("mock-3-2")
def _():
    return min(6 * a + 13 * b for a in range(20) for b in range(20) if 4 * a + 10 * b == 32)


@problem("mock-3-3")
def _():
    return sum((s is None) != (d is None) for _, s, d in product(range(5), [None, *range(4)], [None, *range(3)]))


@problem("mock-3-4")
def _():
    got = {p * (45 - p) for p in range(2, 44) if sp.isprime(p) and sp.isprime(45 - p)}
    assert len(got) == 1
    return got.pop()


@problem("mock-3-5")
def _():
    got = [n for n in range(3, 1000) if R(180 * (n - 2), n) == 5 * R(360, n)]
    assert len(got) == 1
    return got[0]


@problem("mock-3-6")
def _():
    return sp.solve(R(1, 2) + x / 6 - x / 10 - 1, x)[0]


@problem("mock-3-7")
def _():
    got = [n for n in range(1, 2000) if gcd(n, 36) == 6 and lcm(n, 36) == 180]
    assert len(got) == 1
    return got[0]


@problem("mock-3-8")
def _():
    return area(P(0, 0), P(8, 2), P(3, 7))


@problem("mock-3-9")
def _():
    pairs = list(combinations("RRRBBBB", 2))
    return R(sum(a == b for a, b in pairs), len(pairs))


@simulate("mock-3-9")
def _(rng):
    a, b = rng.sample("RRRBBBB", 2)
    return a == b


@problem("mock-3-10")
def _():
    a, b = sp.symbols("a b")
    s = sp.solve([3 * a + b - 10, 7 * a + b - 2], [a, b])
    f = lambda t: s[a] * t + s[b]  # noqa: E731
    return f(f(5))


@problem("mock-3-11")
def _():
    n = 2**4 * 3**3 * 5
    return sum(n % d == 0 and d % 12 == 0 for d in range(1, n + 1))


@problem("mock-3-12")
def _():
    # касание: точка окружности, где OA и PA перпендикулярны
    pts = sp.solve([x**2 + y**2 - 36, x * (x - 10) + y * y], [x, y])
    assert len(pts) == 2
    a, b = (P(*p) for p in pts)
    return area(P(10, 0), a, P(0, 0), b)


@problem("mock-3-13")
def _():
    return sum(w[0] == w[-1] for w in set(permutations("PEPPER")))


@problem("mock-3-14")
def _():
    t = R(2)
    for _ in range(2026):
        t = (1 + t) / (1 - t)
    return t


@problem("mock-3-15")
def _():
    ks = set()
    for k in range(-200, 200):
        d = k * k - 192
        if d > 0 and sp.sqrt(d).is_integer:
            roots = [R(k + e * sp.sqrt(d)) / 2 for e in (1, -1)]
            if all(r.is_integer and r > 0 for r in roots):
                ks.add(k)
    return sum(ks)


@problem("mock-3-16")
def _():
    # высота любая, форма тоже: берём две разные трапеции
    out = set()
    for shift, h in ((2, 10), (-5, 7)):
        d, c, a, b = P(0, 0), P(9, 0), P(shift, h), P(shift + 6, h)
        e = meet(a, c, b, d)
        out.add(sp.nsimplify(area(a, b, c, d) * 12 / area(a, b, e)))
    assert len(out) == 1
    return out.pop()


@problem("mock-3-17")
def _():
    return sum((b * b + 4 * b + 4) % 5 == 0 for b in range(5, 51))


@problem("mock-3-18")
def _():
    a, b, c = P(5, 12), P(0, 0), P(14, 0)
    assert (dist(a, b), dist(a, c)) == (13, 15)
    # центр (t, 0) равноудалён от прямых AB и AC; расстояние через площадь
    t = sp.symbols("t", positive=True)
    to = lambda p, q: 2 * sp.Rational(1, 2) * sp.Abs((q[0] - p[0]) * (0 - p[1]) - (q[1] - p[1]) * (t - p[0])) / dist(p, q)  # noqa: E731
    r1, r2 = to(a, b), to(a, c)
    ts = [s for s in sp.solve(12 * t / 13 - 12 * (14 - t) / 15, t)]
    assert len(ts) == 1 and 0 < ts[0] < 14
    v1, v2 = sp.simplify(r1.subs(t, ts[0])), sp.simplify(r2.subs(t, ts[0]))
    assert v1 == v2
    return v1


@problem("mock-3-19")
def _():
    # центр (0, r), расстояние до образующей 4x + 3y = 24 равно r
    r = sp.symbols("r", positive=True)
    rs = [s for s in sp.solve((24 - 3 * r) ** 2 - 25 * r**2, r) if s < 8]
    assert len(rs) == 1
    return (R(4, 3) * sp.pi * rs[0] ** 3) / (R(1, 3) * sp.pi * 36 * 8)


@problem("mock-3-20")
def _():
    # m <= 78 и n <= 84: из 2/n < 1/6 и 1/m < 1/6 следуют m >= 7, n >= 13; берём с запасом
    return sum(6 * n + 12 * m == m * n for m in range(1, 1000) for n in range(1, 1000))


@problem("mock-3-21")
def _():
    b, c = P(0, 0), P(8, 0)
    ax = R(49 + 64 - 100, 16)
    a = P(ax, sp.sqrt(49 - ax**2))
    d = P(3, 0)
    # окружность через B и D: x^2 + y^2 - 3x + g y = 0
    g = sp.solve(ax**2 + a[1] ** 2 - 3 * ax + x * a[1], x)[0]
    t = sp.symbols("t")
    px, py = c[0] + t * (a[0] - c[0]), t * a[1]
    ts = [s for s in sp.solve(sp.expand(px**2 + py**2 - 3 * px + g * py), t) if sp.simplify(s - 1) != 0]
    assert len(ts) == 1 and 0 < ts[0] < 1
    return sp.sqrt(sp.simplify((px.subs(t, ts[0]) - d[0]) ** 2 + py.subs(t, ts[0]) ** 2))


@problem("mock-3-22")
def _():
    # x^2 = 6n - 5 при n = floor(x); при |x| > 7 левая часть уже положительна
    roots = set()
    for n in range(-50, 51):
        v = 6 * n - 5
        if v >= 0:
            roots |= {s for s in (sp.sqrt(v), -sp.sqrt(v)) if sp.floor(s) == n}
    return len(roots)


@problem("mock-3-23")
def _():
    def e(s):
        return 0 if s >= 3 else 1 + sum(R(1, 6) * e(s + k) for k in range(1, 7))
    return e(0)


@simulate("mock-3-23")
def _(rng):
    s = n = 0
    while s < 3:
        s += rng.randint(1, 6)
        n += 1
    return n


@problem("mock-3-24")
def _():
    return sum(all(abs(a - b) <= 1 for a, b in zip(w, w[1:])) for w in product((1, 2, 3), repeat=7))


@problem("mock-3-25")
def _():
    return sum(gcd(a, b) + lcm(a, b) == 60 for a in range(1, 61) for b in range(1, 61))
