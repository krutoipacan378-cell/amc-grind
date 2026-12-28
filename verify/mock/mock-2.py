from itertools import permutations, product
from math import factorial, isqrt

import sympy as sp

from amc import problem, simulate
from geo import P, area, dist, meet

R = sp.Rational
x, y = sp.symbols("x y", real=True)


@problem("mock-2-1")
def _():
    return 1 / (R(1, 2) + R(1, 3))


@problem("mock-2-2")
def _():
    # единичные клетки рамки
    return sum(not (2 <= i < 10 and 2 <= j < 12) for i in range(12) for j in range(14))


@problem("mock-2-3")
def _():
    return sum(p != q for p, q, _ in product("ABCD", "ABCD", range(1, 6)))


@problem("mock-2-4")
def _():
    return sum(n % 7 == 0 for n in range(101, 300))


@problem("mock-2-5")
def _():
    h = sp.symbols("h", positive=True)
    return sp.solve(5 * h * R(30, 12) - 100, h)[0]


@problem("mock-2-6")
def _():
    # угол A = 50 градусов, форма треугольника не важна: берём две разные
    def deg(u, v, w):
        p, q = u - v, w - v
        return sp.N(sp.acos(p.dot(q) / sp.sqrt(p.dot(p) * q.dot(q))) * 180 / sp.pi, 30)

    out = []
    for ab, ac in ((3, 4), (5, 2)):
        t = sp.N(50 * sp.pi / 180, 50)
        a, b, c = sp.Matrix([0, 0]), sp.Matrix([ab, 0]), sp.Matrix([ac * sp.cos(t), ac * sp.sin(t)])
        la, lb, lc = (b - c).norm(), (a - c).norm(), (a - b).norm()
        i = (a * la + b * lb + c * lc) / (la + lb + lc)
        out.append(deg(b, i, c))
    assert abs(out[0] - out[1]) < 1e-20 and abs(out[0] - round(out[0])) < 1e-20
    return int(round(out[0]))


@problem("mock-2-7")
def _():
    s = str(25**6 * 8**5)
    return len(s) - len(s.rstrip("0"))


@problem("mock-2-8")
def _():
    ps = list(permutations(range(3)))
    return R(sum(sum(p[i] == i for i in range(3)) == 1 for p in ps), len(ps))


@simulate("mock-2-8")
def _(rng):
    p = rng.sample(range(3), 3)
    return sum(p[i] == i for i in range(3)) == 1


@problem("mock-2-9")
def _():
    vals = {sp.simplify(p * q) for p, q in sp.solve([x + y - 10, x**2 + y**2 - 68], [x, y])}
    assert len(vals) == 1
    return vals.pop()


@problem("mock-2-10")
def _():
    a = sp.symbols("a", positive=True)
    s = sp.solve(a**2 + (a + 7) ** 2 - 169, a)
    assert len(s) == 1
    return 2 * (2 * s[0] + 7)


@problem("mock-2-11")
def _():
    return sum(n * n <= 4 * n + 21 for n in range(-100, 101))


@problem("mock-2-12")
def _():
    return sum(set(s) == set("ABC") for s in product("ABC", repeat=4))


@problem("mock-2-13")
def _():
    good = [n for n in range(1, 1000) if 2 * n % 5 == 0 and 2 * (R(2 * n, 5) + 5) == n + 5]
    assert len(good) == 1
    return good[0]


@problem("mock-2-14")
def _():
    return dist(P(3, 3, 0), P(6, 6, 6))


@problem("mock-2-15")
def _():
    r = sp.symbols("r", positive=True)
    a = sp.symbols("a", real=True)
    s = [(p, q) for p, q in sp.solve([a**3 * r**3 - 216, a * (1 + r + r**2) - 26], [a, r]) if q.is_real and q > 1]
    assert len(s) == 1
    return s[0][0] * s[0][1] ** 2


@problem("mock-2-16")
def _():
    a, b, c, d = P(0, 0), P(12, 0), P(12, 12), P(0, 12)
    m = (b + c) / 2
    return area(meet(a, m, b, d), m, c, d)


@problem("mock-2-17")
def _():
    d = sp.symbols("d", positive=True)
    # самая далёкая от центра точка маленькой окружности лежит на дуге
    return sp.solve(sp.sqrt(d**2 + 9) + 3 - 8, d)[0]


@problem("mock-2-18")
def _():
    f, out = factorial(20), 0
    # квадрат делит 20!, значит его корень составлен из 2, 3, 5, 7
    for a, b, c, d in product(range(12), range(6), range(4), range(3)):
        out += f % (2**a * 3**b * 5**c * 7**d) ** 2 == 0
    assert all(f % p**2 for p in (11, 13, 17, 19))
    return out


@problem("mock-2-19")
def _():
    def cube(n):
        return round(n ** (1 / 3)) ** 3 == n
    return next(n for n in range(6, 10000, 6) if isqrt(n // 2) ** 2 == n // 2 and cube(n // 3))


@problem("mock-2-20")
def _():
    return R(sum(len(set(t)) == 3 for t in product(range(4), repeat=4)), 256)


@simulate("mock-2-20")
def _(rng):
    return len({rng.randrange(4) for _ in range(4)}) == 3


@problem("mock-2-21")
def _():
    assert 1083 % 8 == 3 and 1083 % 11 == 5
    return sum(map(int, str(max(n for n in range(100, 1000) if n % 8 == 3 and n % 11 == 5))))


@problem("mock-2-22")
def _():
    n = 10 * sp.log(12)
    v = sp.simplify(sp.expand_log(2 * sp.log(2) / n + sp.log(3) / n, force=True))
    assert abs(sp.N(v - R(1, 10), 30)) < 1e-25
    return sp.nsimplify(sp.N(v, 30), rational=True, tolerance=1e-20)


@problem("mock-2-23")
def _():
    t = sp.symbols("t", real=True)
    # прямая 3x + 4y = t касается кривой при крайних t
    q = sp.Poly(sp.expand((x**2 + ((t - 3 * x) / 4) ** 2 - 6 * x - 2 * (t - 3 * x)) * 16), x)
    return max(sp.solve(sp.discriminant(q), t))


@problem("mock-2-24")
def _():
    assert sum(m & (m >> 1) == 0 for m in range(2**12)) == 377
    return sum(m & (m >> 2) == 0 for m in range(2**12))


@problem("mock-2-25")
def _():
    # для каждого k: x = N / k, и целая часть x должна равняться k
    return sum(any(sp.floor(R(n, k)) == k for k in range(-101, 102) if k) for n in range(1, 101))
