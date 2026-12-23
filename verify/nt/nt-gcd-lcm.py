from math import gcd, lcm

from amc import notes, problem


@notes("nt-gcd-lcm")
def _():
    assert (gcd(12, 18), lcm(12, 18)) == (6, 36)
    assert (gcd(72, 60), lcm(72, 60)) == (12, 360) and 12 * 360 == 4320 == 72 * 60
    assert 391 - 299 == 92 and 299 % 92 == 23 and gcd(391, 299) == 23
    assert [(a, 35 - a) for a in range(1, 18) if gcd(a, 35 - a) == 7] == [(7, 28), (14, 21)]
    assert gcd(8, 15) == 1 and all(gcd(n, n + 1) == 1 for n in range(1, 500))
    # Приёмы
    assert gcd(48, 36) == 12 and lcm(4, 6) == 12
    assert [(a, 300 // a) for a in range(1, 18) if 300 % a == 0 and gcd(a, 300 // a) == 5] == [(5, 60), (15, 20)]
    assert {gcd(2 * n + 9, n + 1) for n in range(1, 200)} == {1, 7} and gcd(21, 7) == 7
    assert sum(lcm(a, b) == 12 for a in range(1, 13) for b in range(1, 13)) == 15
    assert next(n for n in range(1, 99) if n % 4 == 3 and n % 5 == 4) == 19
    # Объяснения
    assert lcm(12, 18) == 36 and lcm(12, 20) == 60 and lcm(84, 120) == 840 and 14 * 20 == 280
    assert sum(lcm(a, b) == 72 for a in range(1, 73) for b in range(a, 73)) == 18
    assert len([x for x in range(1, 11) if x % 3]) == 7


@problem("nt-gcd-lcm-1")
def _():
    return next(t for t in range(1, 5000) if t % 12 == t % 18 == t % 20 == 0)


@problem("nt-gcd-lcm-2")
def _():
    hits = [x for x in range(1, 2000) if gcd(x, 30) == 6 and lcm(x, 30) == 180]
    assert len(hits) == 1
    return hits[0]


@problem("nt-gcd-lcm-3")
def _():
    s = max(s for s in range(1, 85) if 84 % s == 0 and 120 % s == 0)
    return 84 * 120 // s**2


@problem("nt-gcd-lcm-4")
def _():
    return sum(gcd(n, 60) == 12 for n in range(1, 201))


@problem("nt-gcd-lcm-5")
def _():
    return sum(lcm(a, b) == 72 for a in range(1, 73) for b in range(1, 73))


@problem("nt-gcd-lcm-6")
def _():
    return sum(gcd(4 * n + 7, n + 5) > 1 for n in range(1, 101))


@problem("nt-gcd-lcm-7")
def _():
    return sum(gcd(a, 168 - a) == 8 for a in range(1, 84))
