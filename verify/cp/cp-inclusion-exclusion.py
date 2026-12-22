from itertools import permutations, product

from amc import notes, problem


def count(n, *ds):
    return sum(any(x % d == 0 for d in ds) for x in range(1, n + 1))


@notes("cp-inclusion-exclusion")
def _():
    a, b = set(range(15)), set(range(10, 22))
    assert (len(a), len(b), len(a & b), len(a | b), len(a ^ b)) == (15, 12, 5, 22, 17)
    assert count(100, 3, 5) == 47 and count(30, 2, 3, 5) == 22
    assert 15 + 12 - 20 == 7
    assert (14 - 4) + 4 + (10 - 4) == 20
    assert 30 - count(30, 2, 3, 5) == 8
    assert count(60, 4, 6) == 20
    assert sum(len(set(g)) == 3 for g in product(range(3), repeat=4)) == 36


@problem("cp-inclusion-exclusion-1")
def _():
    # x играют на обоих: только пианино + только скрипка + оба + никто = 40
    return next(x for x in range(19) if (24 - x) + (18 - x) + x + 7 == 40)


@problem("cp-inclusion-exclusion-2")
def _():
    assert sum((x % 4 == 0) != (x % 6 == 0) for x in range(1, 201)) == 51
    return count(200, 4, 6)


@problem("cp-inclusion-exclusion-3")
def _():
    return 120 - count(120, 2, 3, 5)


@problem("cp-inclusion-exclusion-4")
def _():
    # единственное заполнение областей (t, c, j, tc, cj, tj, tcj)
    tc, cj, tj = 30 - 10, 25 - 10, 20 - 10
    sol = [(t, c, j) for t in range(56) for c in range(61) for j in range(41)
           if t + tc + tj + 10 == 55 and c + tc + cj + 10 == 60 and j + cj + tj + 10 == 40]
    assert len(sol) == 1
    assert (tc + cj + tj, 100 - sum(sol[0]) - tc - cj - tj - 10) == (45, 10)
    return sum(sol[0])


@problem("cp-inclusion-exclusion-5")
def _():
    return sum(p[0] != 1 and p[-1] != 5 for p in permutations(range(1, 6)))


@problem("cp-inclusion-exclusion-6")
def _():
    gifts = [g for g in product(range(3), repeat=5) if len(set(g)) == 3]
    assert sum(max(map(g.count, range(3))) == 3 for g in gifts) == 60
    return len(gifts)
