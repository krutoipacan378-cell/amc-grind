from fractions import Fraction as F

import sympy as sp

from amc import notes, problem

x, a, b, k = sp.symbols("x a b k")


@notes("al-functions")
def _():
    f = lambda t: t * t - 3 * t
    assert f(-2) == 10
    assert 2 * (4 + 3) == 14 and 2 * 4 + 3 == 11
    assert (9 - 1) // 2 == 4 and 4**2 == 16
    assert [2 * n + 1 for n in (3, 4)] == [7, 9] and sp.degree(5 * x**3 - x + 2) == 3
    op = lambda p, q: p * q - p
    assert op(op(2, 3), 4) == 12
    p = sp.Poly((3 * x - 1) ** 4, x)
    assert sum(p.all_coeffs()) == 16 and p.all_coeffs()[-1] == 1
    assert sp.rem(x**3 + 2 * x, x - 2, x) == 12
    s = sp.solve([a + 2 * b - 1, b + 2 * a - 4])
    assert s[a] == sp.Rational(7, 3)
    v, seen = F(2), []
    for _ in range(100):
        v = 1 / (1 - v)
        seen.append(v)
    assert seen[:3] == [-1, F(1, 2), 2] and v == -1
    assert 3 * 2 * 1 + 5 == 11
    p = sp.Poly((2 * x + 1) ** 5, x).all_coeffs()
    assert sum(p) == 243 and sum(p[:-1]) == 242
    assert sp.expand(3 * (3 * x + 2) + 2) == 9 * x + 8
    # Объяснения
    assert (2 * 3 - 5) ** 2 + 1 == 2 and sp.expand(-2 * (-2 * x - 9) - 9) == 4 * x + 9 and -2 * 5 - 9 == -19


@problem("al-functions-1")
def _():
    f, g = (lambda t: 2 * t - 5), (lambda t: t * t + 1)
    return f(g(3))


@problem("al-functions-2")
def _():
    t = sp.solve(2 * x - 1 - 7)[0]
    return t**2 + 3


@problem("al-functions-3")
def _():
    return sum(sp.Poly((3 * x - 1) ** 5, x).all_coeffs()[:-1])


@problem("al-functions-4")
def _():
    # f линейная: проверяем, что она подходит при всех x
    s = sp.solve(sp.Poly((a * x + b) + 2 * (a * (10 - x) + b) - 3 * x, x).all_coeffs(), [a, b])
    return s[a] * 3 + s[b]


@problem("al-functions-5")
def _():
    v = F(3)
    for _ in range(2027):
        v = 1 - 1 / v
    return sp.Rational(v.numerator, v.denominator)


@problem("al-functions-6")
def _():
    sols = sp.solve([k**2 - 4, k * b + b - 9], [k, b])
    good = [(p, q) for p, q in sols if p > 0]
    assert len(good) == 1
    return good[0][0] * 5 + good[0][1]


@problem("al-functions-7")
def _():
    c = sp.symbols("c0:4")
    P = x**4 + sum(q * x**i for i, q in enumerate(c))
    s = sp.solve([P.subs(x, n) - n for n in range(1, 5)], c)
    return P.subs(s).subs(x, 5)
