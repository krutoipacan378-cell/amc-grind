from itertools import combinations_with_replacement as cwr, product

from amc import notes, problem

D2 = list(product(range(1, 7), repeat=2))


def change(total, coins):
    if not coins:
        return total == 0
    return sum(change(total - k * coins[0], coins[1:]) for k in range(total // coins[0] + 1))


def squares(w, h):
    return sum(1 for x, y, k in product(range(w), range(h), range(1, 9)) if x + k <= w and y + k <= h)


@notes("cp-casework")
def _():
    assert sum((a + b) % 5 == 0 for a, b in D2) == 7
    assert change(50, [25, 10, 5]) == 10 and change(50, [10, 5]) == 6 and change(25, [10, 5]) == 3
    assert sum(1 for x in range(1, 6) for y in range(1, 6) if x < y) == 10
    assert squares(3, 3) == 14 == 3 * 4 * 7 // 6
    assert sum("3" in str(n) for n in range(10, 100)) == 18
    assert change(30, [25, 10, 5]) == 5 and change(30, [10, 5]) == 4
    assert sum(abs(a - b) == 3 for a, b in D2) == 6
    assert [sum(a + b == s for a, b in D2) for s in range(2, 13)] == [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]
    assert sum(sum(t) == 6 for t in cwr(range(1, 7), 3)) == 3


@problem("cp-casework-1")
def _():
    prime = lambda n: n > 1 and all(n % d for d in range(2, n))
    return sum(prime(a + b) for a, b in D2)


@problem("cp-casework-2")
def _():
    assert change(40, [25, 10, 5, 1]) == 31
    return change(40, [25, 10, 5])


@problem("cp-casework-3")
def _():
    return squares(5, 4)


@problem("cp-casework-4")
def _():
    return sum(sum(map(int, str(n))) == 6 for n in range(100, 1000))


@problem("cp-casework-5")
def _():
    ts = [t for t in cwr(range(1, 16), 3) if sum(t) == 15]
    assert len(ts) == 19
    return sum(a + b > c for a, b, c in ts)


@problem("cp-casework-6")
def _():
    return sum("12" in str(n) for n in range(1000, 10000))
