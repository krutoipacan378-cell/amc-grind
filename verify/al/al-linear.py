from itertools import combinations_with_replacement
from statistics import mean, median, mode

import sympy as sp

from amc import notes, problem

x, y, a, b, c, k = sp.symbols("x y a b c k")


@notes("al-linear")
def _():
    assert sp.solve(4 * x - 24) == [6]
    assert next(t for t in range(99) if 38 + t == 2 * (10 + t)) + 10 == 28
    assert sp.solve([2 * x + y - 11, x - y - 1]) == {x: 4, y: 3}
    assert sp.solve([x + 2 * y - 3, 2 * x + 4 * y - 7]) == []
    assert mean([8] * 5 + [14]) == 9
    v = [2, 3, 3, 7, 10]
    assert (median(v), mode(v), max(v) - min(v), mean(v)) == (3, 3, 8, 5)
    s = sp.solve([7 * x + 3 * y - 26, 3 * x + 7 * y - 34])
    assert s[x] + s[y] == 6
    assert sorted(sp.solve([a + b - 5, b + c - 7, a + c - 8]).values()) == [2, 3, 5]
    assert mean([10] * 4 + [20]) == 12
    assert max(t[2] for t in combinations_with_replacement(range(1, 19), 3) if sum(t) == 18 and t[1] == 5) == 12
    assert sp.expand((a + 2 * b + 3 * c) + (3 * a + 2 * b + c) - 4 * (a + b + c)) == 0
    # Объяснения
    s = sp.solve([3 * x + 5 * y - 31, 5 * x + 3 * y - 33])
    assert s[x] - s[y] == 1
    assert sp.solve([3 * x - 4, 12 * y - 8]) == {x: sp.Rational(4, 3), y: sp.Rational(2, 3)}


@problem("al-linear-1")
def _():
    return next(4 * n for n in range(1, 99) if 4 * n + 6 == 2 * (n + 6))


@problem("al-linear-2")
def _():
    s = sp.solve([3 * x + 5 * y - 31, 5 * x + 3 * y - 33])
    return s[x] + s[y]


@problem("al-linear-3")
def _():
    return sp.Rational(8 * 15 - 6 * 13, 2)


@problem("al-linear-4")
def _():
    return max(sp.solve([a + b - 17, b + c - 24, a + c - 21]).values())


@problem("al-linear-5")
def _():
    det = sp.Matrix([[3, k], [k, 12]]).det()
    bad = [r for r in sp.solve(det) if not sp.solve([3 * x + r * y - 4, r * x + 12 * y - 8], [x, y])]
    assert len(bad) == 1
    return bad[0]


@problem("al-linear-6")
def _():
    best = 0
    for p in range(1, 11):
        for q in range(p, 11):
            for u in range(10, 61):
                e = 60 - p - q - 10 - u
                if e >= u:
                    best = max(best, e)
    return best


@problem("al-linear-7")
def _():
    s = sp.solve([3 * a + 7 * b + c - 44, 4 * a + 10 * b + c - 57], [a, b])
    return sp.simplify(s[a] + s[b] + c)
