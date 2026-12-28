from itertools import combinations, permutations, product
from math import isqrt, prod

import sympy as sp

from amc import problem, simulate
from geo import P, area, dist, foot

R = sp.Rational
x, y, b, c = sp.symbols("x y b c", real=True)


@problem("mock-1-1")
def _():
    return 2**10 - 2**9 - 2**8


@problem("mock-1-2")
def _():
    return R(60) * R(80, 100) * R(105, 100)


@problem("mock-1-3")
def _():
    return sum(1 for p, q in combinations("aaaccccccc", 2) if "a" in (p, q))


@problem("mock-1-4")
def _():
    return [w * (w + 5) for w in range(1, 40) if 2 * (w + w + 5) == 34][0]


@problem("mock-1-5")
def _():
    return max(sp.primefactors(2**12 - 1))


@problem("mock-1-6")
def _():
    t = sp.solve(x + 2 * x + x + 12 - 72, x)[0]
    return max(t, 2 * t, t + 12)


@problem("mock-1-7")
def _():
    # прямая через лампу (0, 15) и макушку (12, 6) доходит до земли
    slope = R(6 - 15, 12)
    return -15 / slope - 12


@problem("mock-1-8")
def _():
    ps = list(combinations(range(1, 7), 2))
    return R(sum(p + q >= 9 for p, q in ps), len(ps))


@simulate("mock-1-8")
def _(rng):
    return sum(rng.sample(range(1, 7), 2)) >= 9


@problem("mock-1-9")
def _():
    return next(n for n in range(2, 1000) if n % 4 == n % 6 == n % 10 == 1)


@problem("mock-1-10")
def _():
    s = sp.solve([1 + b + c - 3, 25 + 5 * b + c - 3], [b, c])
    assert s[c] == 8
    return 49 + 7 * s[b] + s[c]


@problem("mock-1-11")
def _():
    terms = []
    for n in range(1, 11):
        terms.append(3 * n * n + 2 * n - sum(terms))
    return terms[9]


@problem("mock-1-12")
def _():
    return sum(1 for n in range(1000, 10000) if prod(map(int, str(n))) == 12)


@problem("mock-1-13")
def _():
    r = sp.sqrt(18)
    big = area(P(-r, -r), P(r, -r), P(r, r), P(-r, r))
    return big - area(P(r, 0), P(0, r), P(-r, 0), P(0, -r))


@problem("mock-1-14")
def _():
    t = sp.symbols("t", positive=True)
    return sp.solve(24 / t + R(24, 56) - 1, t)[0]


@problem("mock-1-15")
def _():
    return sum(n * n % 12 == 4 for n in range(1, 101))


@problem("mock-1-16")
def _():
    a, b_, c_, d = P(0, 0), P(4, 0), P(4, 3), P(0, 3)
    return dist(foot(b_, a, c_), foot(d, a, c_))


@problem("mock-1-17")
def _():
    return sum(all(not (p[i] < 3 and p[i + 1] < 3) for i in range(6)) for p in permutations(range(7)))


@problem("mock-1-18")
def _():
    a, b_, c_ = P(0, 0), P(18, 0), P(5, 10)
    assert area(a, b_, c_) == 90
    return area(a + (b_ - a) / 3, b_ + (c_ - b_) / 3, c_ + (a - c_) / 3)


@problem("mock-1-19")
def _():
    return len({r + s for r in range(1, 200) for s in range(1, 200) if r * s == r + s + 23})


@problem("mock-1-20")
def _():
    return sum((n * n + 3 * n + 62) % (n + 2) == 0 for n in range(1, 1000))


@problem("mock-1-21")
def _():
    return R(sum(prod(t) % 8 == 0 for t in product(range(1, 7), repeat=4)), 6**4)


@simulate("mock-1-21")
def _(rng):
    return prod(rng.randint(1, 6) for _ in range(4)) % 8 == 0


@problem("mock-1-22")
def _():
    # между (n+14)^2 и (n+15)^2 квадратов нет, поэтому дальше 200 искать нечего
    return sum(n for n in range(1, 5000) if isqrt(n * n + 30 * n) ** 2 == n * n + 30 * n)


@problem("mock-1-23")
def _():
    pts = sp.solve([x**2 + y - 12, y**2 + x - 12], [x, y])
    assert len(pts) == 4 and all(v.is_real for p in pts for v in p)
    return sum({sp.simplify(p * q) for p, q in pts})


@problem("mock-1-24")
def _():
    def ok(s):
        return all((i > 0 and s[i - 1] == s[i]) or (i < 9 and s[i + 1] == s[i]) for i in range(10))
    assert sum("AA" not in "".join(s) for s in product("AB", repeat=10)) == 144
    return sum(ok(s) for s in product("AB", repeat=10))


@problem("mock-1-25")
def _():
    a, b_, c_ = P(0, 2 * sp.sqrt(3)), P(-3, -sp.sqrt(3)), P(3, -sp.sqrt(3))
    on = x**2 + y**2 - 12
    ratio = (x + 3) ** 2 + (y + sp.sqrt(3)) ** 2 - 4 * ((x - 3) ** 2 + (y + sp.sqrt(3)) ** 2)
    ds = [p for p in sp.solve([on, ratio], [x, y]) if p[1] < -sp.sqrt(3)]
    assert len(ds) == 1
    return dist(a, P(*ds[0]))
