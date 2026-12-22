from itertools import combinations
from math import comb

import sympy as sp

from amc import notes, problem

x = sp.symbols("x", positive=True)


def coeffs(e):
    return sp.Poly(sp.expand(e), x).all_coeffs()


@notes("cp-binomial")
def _():
    assert comb(5, 2) == comb(4, 1) + comb(4, 2) == 10
    assert coeffs((x + 1) ** 4) == [1, 4, 6, 4, 1] and coeffs((x + 1) ** 3) == [1, 3, 3, 1]
    assert sp.expand((x + 2) ** 5).coeff(x, 3) == 40
    assert sum(comb(4, k) for k in range(5)) == 16 and 1 + 6 + 1 == 8
    assert [comb(n, 2) for n in range(2, 6)] == [1, 3, 6, 10] and comb(6, 3) == 20
    assert sum(coeffs((3 * x - 1) ** 4)) == 16
    assert coeffs((x + 2) ** 3) == [1, 6, 12, 8]
    assert sp.expand((x + 1 / x) ** 4).coeff(x, 0) == 6
    assert 11 ** 4 == 14641


@problem("cp-binomial-1")
def _():
    c = coeffs((x + 3) ** 4)
    assert c[1] == 12 and c[3] == 108
    return c[2]


@problem("cp-binomial-2")
def _():
    c = coeffs((2 * x + 1) ** 5)
    assert max(c) == 80 and c[0] == 32
    return sum(c)


@problem("cp-binomial-3")
def _():
    # C(n, 3) = число троек, перебор
    return sum(sum(1 for _ in combinations(range(n), 3)) for n in range(3, 10))


@problem("cp-binomial-4")
def _():
    return sp.expand((x ** 2 + 2 / x) ** 6).coeff(x, 0)


@problem("cp-binomial-5")
def _():
    return sum(1 for m in range(1, 1024) if bin(m).count("1") % 2 == 0)


@problem("cp-binomial-6")
def _():
    terms = [sp.sqrt(2) ** (100 - k) * sp.cbrt(3) ** k * comb(100, k) for k in range(101)]
    return sum(1 for t in terms if t.is_integer)
