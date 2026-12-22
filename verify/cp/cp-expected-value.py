from fractions import Fraction as F
from itertools import combinations, permutations, product

from amc import notes, problem, simulate

D = range(1, 7)
D2 = list(product(D, repeat=2))


def mean(xs):
    xs = list(xs)
    return F(sum(xs), len(xs))


@notes("cp-expected-value")
def _():
    assert mean(D) == F(7, 2) and mean(map(sum, D2)) == 7
    assert mean(m.count(1) for m in product((0, 1), repeat=10)) == 5
    assert 1 / F(1, 6) == 6 == 1 + F(5, 6) * 6
    assert 1 + F(1, 2) * 2 == 2
    assert mean(sum(i == x for i, x in enumerate(p)) for p in permutations(range(3))) == 1
    assert mean(map(sum, product(D, repeat=3))) == F(21, 2)
    pairs = list(combinations(range(1, 6), 2))
    assert mean(map(min, pairs)) == 2 and mean(map(max, pairs)) == 4


@problem("cp-expected-value-1")
def _():
    return F(2, 2) + F(3, 3) + F(12, 6)


@simulate("cp-expected-value-1")
def _(r):
    return r.choice([2, 2, 2, 3, 3, 12])


@problem("cp-expected-value-2")
def _():
    return mean(t.count("r") for t in combinations("rrrrbbbbbb", 3))


@simulate("cp-expected-value-2")
def _(r):
    return r.sample("rrrrbbbbbb", 3).count("r")


@problem("cp-expected-value-3")
def _():
    assert mean(map(min, D2)) == F(91, 36)
    assert mean(max(d) for d in D2 if d[0] != d[1]) == F(14, 3)
    return mean(map(max, D2))


@simulate("cp-expected-value-3")
def _(r):
    return max(r.randint(1, 6), r.randint(1, 6))


@problem("cp-expected-value-4")
def _():
    # e[k]: сколько ещё ждать, если k игрушек уже есть; e = 1 + k/3 e + (3-k)/3 e_next
    e = F(0)
    for k in (2, 1, 0):
        e = (1 + F(3 - k, 3) * e) / F(3 - k, 3)
    return e


@simulate("cp-expected-value-4")
def _(r):
    seen, n = set(), 0
    while len(seen) < 3:
        seen.add(r.randrange(3))
        n += 1
    return n


@problem("cp-expected-value-5")
def _():
    return mean(sum(a != b for a, b in zip(p, p[1:])) for p in permutations("BBBBGGG"))


@simulate("cp-expected-value-5")
def _(r):
    p = r.sample("BBBBGGG", 7)
    return sum(a != b for a, b in zip(p, p[1:]))


@problem("cp-expected-value-6")
def _():
    # перебор всех 64 стратегий: какие первые числа перебрасывать
    best = max(mean(b if a in again else a for a, b in D2)
               for k in range(7) for again in combinations(D, k))
    assert mean(b if a < 3 else a for a, b in D2) == F(25, 6)
    return best


@simulate("cp-expected-value-6")
def _(r):
    a = r.randint(1, 6)
    return a if a > 3 else r.randint(1, 6)
