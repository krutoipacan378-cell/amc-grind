from itertools import permutations, product

from amc import notes, problem

S = lambda n: sum(map(int, str(n)))
alt = lambda n: sum(int(c) * (-1) ** i for i, c in enumerate(reversed(str(n))))


@notes("nt-divisibility")
def _():
    assert 91 % 7 == 0 and 91 == 70 + 21
    assert 7316 % 4 == 0 and 316 == 8 * 39 + 4 and 7316 % 8 != 0
    assert S(5724) == 18 and 9 * 636 == 5724
    assert alt(9185) == -11 and 11 * 835 == 9185
    assert 18 % 2 == 18 % 6 == 0 and 18 % 12 == 6
    assert 7 * 8 * 9 == 504 == 6 * 84
    for n in range(1, 3000):
        assert (n - S(n)) % 9 == 0 and (n - alt(n)) % 11 == 0
        assert n * (n + 1) * (n + 2) % 6 == 0
    # Приёмы
    assert [n for n in range(4000, 5000) if n // 10 % 10 == 6 and n % 45 == 0] == [4365, 4860]
    assert 7295418 % 9 == 0
    assert 1001 - 700 == 301 and 301 - 280 == 21 and 7 * 11 * 13 == 1001
    assert len([n for n in range(1, 101) if n % 4 == 0 and n % 6]) == 17 and 100 // 4 == 25 and 100 // 12 == 8
    # Объяснения неверных вариантов
    assert 1000 // 18 == 55 and 1000 // 54 == 18 and 1000 // 6 == 166
    assert sum(n % 11 == 0 for n in range(100, 1000)) == 81
    assert 3474 == 9 * 386 and 37584 == 72 * 522 and 72 * 1696 == 122112
    assert 212112 % 72 == 0 and 2112 % 24 == 0


@problem("nt-divisibility-1")
def _():
    hits = [a for a in range(10) if int(f"3{a}7{a}") % 9 == 0]
    assert len(hits) == 1
    return hits[0]


@problem("nt-divisibility-2")
def _():
    return sum(int("".join(p)) % 4 == 0 for p in permutations("1234"))


@problem("nt-divisibility-3")
def _():
    return sum(n % 6 == 0 and n % 9 != 0 for n in range(1, 1001))


@problem("nt-divisibility-4")
def _():
    hits = [a + b for a in range(10) for b in range(10) if int(f"3{a}58{b}") % 72 == 0]
    assert len(hits) == 1
    return hits[0]


@problem("nt-divisibility-5")
def _():
    return sum(n % 11 == 0 and S(n) == 13 for n in range(100, 1000))


@problem("nt-divisibility-6")
def _():
    from math import gcd
    g = 0
    for n in range(3, 2001, 2):
        g = gcd(g, n**3 - n)
    return g


@problem("nt-divisibility-7")
def _():
    return min(int("".join(c)) for k in range(1, 10) for c in product("12", repeat=k) if int("".join(c)) % 72 == 0)
