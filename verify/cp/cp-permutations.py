from itertools import permutations
from math import factorial as f

from amc import notes, problem


def near(p, a, b):
    return abs(p.index(a) - p.index(b)) == 1


@notes("cp-permutations")
def _():
    assert f(5) == 120 and f(4) == 24
    assert len(list(permutations(range(8), 3))) == 336
    assert len(set(permutations("LEVEL"))) == 30
    assert len({min(p[i:] + p[:i] for i in range(5)) for p in permutations("ABCDE")}) == 24
    row = list(permutations("ABCDE"))
    assert sum(near(p, "A", "B") for p in row) == 48
    assert sum(not near(p, "A", "B") for p in row) == 72
    together = [p for p in permutations("MNKrs") if max(map(p.index, "MNK")) - min(map(p.index, "MNK")) == 2]
    assert len(together) == 36
    assert sum(1 for p in permutations("1234abc") if not any(p[i] in "abc" and p[i + 1] in "abc" for i in range(6))) == 1440
    assert sum(1 for p in row if p.index("A") < p.index("B") < p.index("C")) == 20
    assert sorted("".join(p) for p in row).index("CABDE") + 1 == 49
    assert f(10) // f(8) == 90


@problem("cp-permutations-1")
def _():
    return sum(1 for p in permutations("Dabcd") if "D" in (p[0], p[-1]))


@problem("cp-permutations-2")
def _():
    return sum(1 for _ in permutations(range(9), 3))


@problem("cp-permutations-3")
def _():
    return len(set(permutations("BANANA")))


@problem("cp-permutations-4")
def _():
    seen = {min(p[i:] + p[:i] for i in range(6)) for p in permutations("ABcdef")}
    return sum(1 for p in seen if (p.index("A") - p.index("B")) % 6 not in (1, 5))


@problem("cp-permutations-5")
def _():
    return sum(1 for p in set(permutations("SEVENTH")) if "EE" not in "".join(p))


@problem("cp-permutations-6")
def _():
    xs = sorted(int("".join(p)) for p in permutations("12345"))
    assert (xs[71], xs[83], xs[85], xs[86]) == (35421, 42531, 43152, 43215)
    return xs[84]


@problem("cp-permutations-7")
def _():
    xs = [int("".join(p)) for p in set(permutations("001122")) if p[0] != "0"]
    assert len(xs) == 60
    return sum(1 for x in xs if x % 2 == 0)
