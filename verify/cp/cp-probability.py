from fractions import Fraction as F
from itertools import combinations, product

from amc import notes, problem, simulate

D = range(1, 7)
D2 = list(product(D, repeat=2))


def share(xs, ok):
    xs = list(xs)
    return F(sum(map(bool, map(ok, xs))), len(xs))


def alternate(p):
    """Вероятность первого: p = win + (1-win)^2 p."""
    return p / (1 - (1 - p) ** 2)


@notes("cp-probability")
def _():
    assert share(D2, lambda d: sum(d) == 7) == F(1, 6)
    assert share(product("HT", D), lambda t: t == ("H", 6)) == F(1, 12)
    assert share(combinations("RRRBB", 2), lambda t: t == ("R", "R")) == F(3, 10)
    assert share(product("HT", repeat=4), lambda t: t.count("H") == 2) == F(3, 8)
    assert share([d for d in D2 if d[0] % 2 == 0], lambda d: sum(d) == 8) == F(1, 6)
    assert share(D2, lambda d: d[0] > d[1]) == F(5, 12)
    assert F(4, 52) == F(1, 13)
    assert alternate(F(1, 6)) == F(6, 11)
    assert share(combinations("bbbbggg", 2), lambda t: t[0] != t[1]) == F(4, 7)


@problem("cp-probability-1")
def _():
    assert share(product("RRRRRGGG", repeat=2), lambda t: t[0] == t[1]) == F(17, 32)
    return share(combinations("RRRRRGGG", 2), lambda t: t[0] == t[1])


@simulate("cp-probability-1")
def _(r):
    a, b = r.sample("RRRRRGGG", 2)
    return a == b


@problem("cp-probability-2")
def _():
    d3 = list(product(D, repeat=3))
    assert share(d3, lambda d: len(set(d)) == 2) == F(5, 12)
    return share(d3, lambda d: len(set(d)) == 3)


@simulate("cp-probability-2")
def _(r):
    return len({r.randint(1, 6) for _ in range(3)}) == 3


@problem("cp-probability-3")
def _():
    return share(product("HT", repeat=6), lambda t: t.count("H") > 3)


@simulate("cp-probability-3")
def _(r):
    return sum(r.random() < 0.5 for _ in range(6)) > 3


@problem("cp-probability-4")
def _():
    even = [p for p in combinations(range(1, 10), 2) if sum(p) % 2 == 0]
    return share(even, lambda p: p[0] % 2)


@simulate("cp-probability-4")
def _(r):
    while True:
        a, b = r.sample(range(1, 10), 2)
        if (a + b) % 2 == 0:
            return a % 2 == 1


@problem("cp-probability-5")
def _():
    assert F(1, 3) + F(4, 9) * F(1, 3) == F(13, 27)
    return alternate(F(1, 3))


@simulate("cp-probability-5")
def _(r):
    turn = 0
    while r.randint(1, 6) < 5:
        turn += 1
    return turn % 2 == 0


@problem("cp-probability-6")
def _():
    # 3 монеты по 2 стороны, 2 броска: 12 равновозможных исходов
    coins = ["HT", "HT", "HH"]
    outs = [(c, coins[c][a], coins[c][b]) for c, a, b in product(range(3), range(2), range(2))]
    return share([o for o in outs if o[1:] == ("H", "H")], lambda o: o[0] == 2)


@simulate("cp-probability-6")
def _(r):
    while True:
        c = r.choice(["HT", "HT", "HH"])
        if r.choice(c) == "H" and r.choice(c) == "H":
            return c == "HH"
