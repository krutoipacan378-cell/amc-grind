from fractions import Fraction as F
from math import isqrt

from amc import notes, problem

pos = lambda n: range(1, n)
sq = lambda n: isqrt(n) ** 2 == n


@notes("nt-diophantine")
def _():
    assert [(x, y) for x in pos(20) for y in pos(20) if 2 * x + 3 * y == 12] == [(3, 2)]
    assert not [1 for x in range(-50, 50) for y in range(-50, 50) if 6 * x + 9 * y == 20]
    assert [(x, y) for x in pos(20) for y in pos(20) if 3 * x + 5 * y == 31] == [(2, 5), (7, 2)]
    dif = lambda n: [(x, y) for x in pos(99) for y in pos(x) if x * x - y * y == n]
    assert dif(21) == [(5, 2), (11, 10)]
    assert [(x, y) for x in pos(20) for y in pos(20) if x * y + 2 * x + 3 * y == 9] == [(2, 1)]
    assert not [1 for x in range(46) if 2027 - x * x >= 0 and sq(2027 - x * x)]
    unpaid = lambda a, b: [n for n in range(a * b) if not any((n - a * i) % b == 0 for i in range(n // a + 1))]
    assert max(unpaid(3, 5)) == 7 and unpaid(4, 7)[-3:] == [10, 13, 17]
    # Приёмы
    assert [(x, y) for y in range(9) for x in range(16) if 4 * x + 7 * y == 60] == [(15, 0), (8, 4), (1, 8)]
    six = [(x, y) for x in pos(99) for y in pos(99) if F(1, x) + F(1, y) == F(1, 6)]
    assert len(six) == 9 and sum(x <= y for x, y in six) == 5
    assert len(dif(40)) == 2
    assert [(x, y) for x in pos(20) for y in pos(20) if (x - 2) * (y - 3) == 2] == [(1, 1), (3, 5), (4, 4)]
    assert sum(sum(range(a, b)) == 15 for a in pos(16) for b in range(a + 2, 17)) == 3
    # Объяснения
    assert 27 == 4 * 5 + 7 and 112 + 113 == 225 and 100 + 576 == 676 == 26**2
    odd = [b - a for a in pos(226) for b in range(a + 2, 227) if sum(range(a, b)) == 225 and (b - a) % 2]
    assert sorted(odd) == [3, 5, 9, 15]
    assert sum(576 % d == 0 for d in pos(24)) == 10


@problem("nt-diophantine-1")
def _():
    return sum(3 * x + 5 * y == 47 for x in range(20) for y in range(20))


@problem("nt-diophantine-2")
def _():
    ok = {4 * i + 7 * j for i in range(60) for j in range(60)}
    return max(n for n in range(200) if n not in ok)


@problem("nt-diophantine-3")
def _():
    return sum(x * x - y * y == 60 for x in pos(61) for y in pos(61))


@problem("nt-diophantine-4")
def _():
    return sum(x * y == 3 * x + 4 * y for x in pos(300) for y in pos(300))


@problem("nt-diophantine-5")
def _():
    # x <= y, значит x <= 20, а y находится однозначно
    n = 0
    for x in range(11, 21):
        y = 1 / (F(1, 10) - F(1, x))
        n += y.denominator == 1 and y >= x
    return n


@problem("nt-diophantine-6")
def _():
    # c - b >= 1, поэтому b < 24^2 / 2
    return sum(sq(576 + b * b) for b in pos(289))


@problem("nt-diophantine-7")
def _():
    n = 0
    for a in pos(225):
        s = 0
        for k in range(a, 226):
            s += k
            if s >= 225:
                n += s == 225 and k > a
                break
    return n
