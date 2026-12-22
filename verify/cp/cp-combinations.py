from itertools import combinations, permutations, product
from math import comb

from amc import notes, problem


def paths(a, b):
    return [p for p in product("RU", repeat=a + b) if p.count("U") == b]


@notes("cp-combinations")
def _():
    assert len(list(combinations(range(5), 2))) == 10
    assert len(list(combinations(range(7), 3))) == 35
    assert comb(10, 8) == comb(10, 2) == 45
    assert sum(1 for g in combinations("bbbbbgggg", 3) if g.count("g") == 1) == 40
    assert len(list(combinations(range(6), 2))) == 15
    assert sum(1 for a, b in combinations(range(6), 2) if b - a not in (1, 5)) == 9
    assert len(paths(3, 2)) == 10
    assert len({frozenset((frozenset(c), frozenset(range(6)) - set(c))) for c in combinations(range(6), 3)}) == 10
    assert sum(1 for x in combinations(range(3), 2) for y in combinations(range(4), 2)) == 18
    inc = [n for n in range(100, 1000) if str(n)[0] < str(n)[1] < str(n)[2]]
    dec = [n for n in range(100, 1000) if str(n)[0] > str(n)[1] > str(n)[2]]
    assert (len(inc), len(dec)) == (84, 120)
    assert comb(6, 3) - comb(4, 3) == 16
    assert sum(1 for p in paths(3, 3) if p[:2].count("U") == 1) == 12
    assert sum(1 for g in combinations(["b1", "b2", "g1", "g2"], 2) if any(x[0] == "g" for x in g)) == 5


@problem("cp-combinations-1")
def _():
    return sum(1 for a in range(8) for b in range(8) if a != b)  # дома и в гостях


@problem("cp-combinations-2")
def _():
    people = [("t", i) for i in range(5)] + [("s", i) for i in range(6)]
    return sum(1 for g in combinations(people, 5) if sum(p[0] == "t" for p in g) == 2)


@problem("cp-combinations-3")
def _():
    return sum(1 for p in paths(4, 3) if p[:3].count("U") == 1)


@problem("cp-combinations-4")
def _():
    pts = list(product(range(3), repeat=2))
    return sum(1 for (a, b), (c, d), (e, f) in combinations(pts, 3) if (c - a) * (f - b) != (e - a) * (d - b))


@problem("cp-combinations-5")
def _():
    return len({frozenset(frozenset(p[i:i + 2]) for i in range(0, 8, 2)) for p in permutations(range(8))})


@problem("cp-combinations-6")
def _():
    def ok(s):
        z = list(zip(s, s[1:]))
        return all(a < b for a, b in z) or all(a > b for a, b in z)
    return sum(1 for n in range(1000, 10000) if ok(str(n)))


@problem("cp-combinations-7")
def _():
    return sum(1 for c in combinations(range(10), 3) if all((a - b) % 10 not in (1, 9) for a, b in combinations(c, 2)))
