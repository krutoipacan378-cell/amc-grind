from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import prod

from amc import notes, problem, simulate

DICE = range(1, 7)


@notes("cp-complement")
def _():
    assert sum(1 for p in permutations("ABCDE") if abs(p.index("A") - p.index("B")) > 1) == 72
    assert sum(1 for n in range(100, 1000) if "7" in str(n)) == 252
    assert sum(1 for c in product("HT", repeat=4) if "H" in c) == 15
    assert sum(1 for c in product("HT", repeat=5) if c.count("H") >= 2) == 26
    assert F(sum(1 for d in product(DICE, repeat=2) if 6 in d), 36) == F(11, 36)
    d3 = list(product(DICE, repeat=3))
    assert sum(1 for d in d3 if prod(d) % 2 == 0) == 189
    assert sum(1 for d in product(DICE, repeat=2) if prod(d) % 5 == 0) == 11
    assert sum(1 for d in d3 if len(set(d)) < 3) == 96
    assert sum(1 for c in product("HT", repeat=6) if c.count("H") <= 4) == 57


@problem("cp-complement-1")
def _():
    return sum(1 for n in range(10000) if "5" in f"{n:04d}")


@problem("cp-complement-2")
def _():
    return F(sum(1 for a, b in product(DICE, repeat=2) if a * b % 2 == 0), 36)


@simulate("cp-complement-2")
def _(r):
    return r.randint(1, 6) * r.randint(1, 6) % 2 == 0


@problem("cp-complement-3")
def _():
    return sum(1 for t in combinations(["m"] * 5 + ["w"] * 4, 4) if "w" in t)


@problem("cp-complement-4")
def _():
    return sum(1 for n in range(1000, 10000) if len(set(str(n))) < 4)


@problem("cp-complement-5")
def _():
    xs = list(combinations(range(1, 11), 3))
    return F(sum(1 for t in xs if prod(t) % 3 == 0), len(xs))


@simulate("cp-complement-5")
def _(r):
    return prod(r.sample(range(1, 11), 3)) % 3 == 0


@problem("cp-complement-6")
def _():
    subs = [c for k in range(11) for c in combinations(range(1, 11), k)]
    return sum(1 for s in subs if any(x % 2 for x in s) and any(x % 2 == 0 for x in s))
