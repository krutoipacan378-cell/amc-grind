from itertools import combinations, product

from amc import notes, problem


def sols(k, total, lo=0, hi=99, le=False):
    """Все наборы из k целых чисел от lo до hi с данной суммой (или суммой не больше)."""
    r = range(lo, min(hi, total) + 1)
    return [t for t in product(r, repeat=k) if (sum(t) <= total if le else sum(t) == total)]


@notes("cp-stars-bars")
def _():
    assert len(sols(3, 5)) == 21 and len(sols(3, 5, lo=1)) == 6
    assert sum(t[0] >= 2 for t in sols(3, 7)) == 21
    assert len(sols(2, 4, le=True)) == 15
    assert sum(t[0] <= 3 for t in sols(3, 5)) == 18
    assert len(sols(3, 4)) == 15 and len(list(product(range(3), repeat=4))) == 81
    assert len(sols(3, 10, lo=2)) == 15
    assert len(sols(3, 6, lo=1, hi=6)) == 10
    assert sum(b - a > 1 and c - b > 1 for a, b, c in combinations(range(10), 3)) == 56
    assert len({tuple(p.count(x) for x in "abc") for p in product("abc", repeat=4)}) == 15


@problem("cp-stars-bars-1")
def _():
    return len(sols(3, 8))


@problem("cp-stars-bars-2")
def _():
    return len(sols(4, 9, lo=1))


@problem("cp-stars-bars-3")
def _():
    s = sols(4, 8, lo=1, hi=6)
    assert len({tuple(sorted(t)) for t in s}) == 5
    return len(s)


@problem("cp-stars-bars-4")
def _():
    return sum(x >= 1 and y >= 2 and z >= 3 for x, y, z in sols(3, 15))


@problem("cp-stars-bars-5")
def _():
    return len(sols(3, 6, le=True))


@problem("cp-stars-bars-6")
def _():
    assert len(sols(3, 12, hi=9)) == 73
    return sum(sum(map(int, str(n))) == 12 for n in range(100, 1000))
