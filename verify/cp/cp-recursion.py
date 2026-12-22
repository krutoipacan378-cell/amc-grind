from itertools import product

from amc import notes, problem


def climbs(n, moves=(1, 2), broken=()):
    """Все последовательности ходов, перебором."""
    def go(at):
        if at == n:
            return 1
        return sum(go(at + m) for m in moves if at + m <= n and at + m not in broken)
    return go(0)


def strings(alphabet, n, bad):
    return sum(bad not in "".join(s) for s in product(alphabet, repeat=n))


def tilings(n):
    """Полоска 2 на n доминошками, перебор по клеткам."""
    def go(free):
        if not free:
            return 1
        x, y = min(free)
        return sum(go(free - {(x, y), c}) for c in ((x + 1, y), (x, y + 1)) if c in free)
    return go(frozenset(product(range(n), range(2))))


@notes("cp-recursion")
def _():
    assert [climbs(n) for n in range(1, 6)] == [1, 2, 3, 5, 8]
    assert [climbs(n, (1, 2, 3)) for n in range(1, 6)] == [1, 2, 4, 7, 13]
    assert [strings("HT", n, "HH") for n in range(1, 6)] == [2, 3, 5, 8, 13]
    assert [2 ** n - 1 for n in range(1, 5)] == [1, 3, 7, 15]
    assert [1 + n * (n + 1) // 2 for n in range(5)] == [1, 2, 4, 7, 11]
    cell = {}
    for y, x in product(range(3), range(4)):
        cell[x, y] = 0 if (x, y) == (1, 1) else 1 if (x, y) == (0, 0) else cell.get((x - 1, y), 0) + cell.get((x, y - 1), 0)
    assert [cell[x, y] for y in range(3) for x in range(4)] == [1, 1, 1, 1, 1, 0, 1, 2, 1, 1, 2, 4]
    assert [tilings(n) for n in range(1, 5)] == [1, 2, 3, 5]
    assert pow(2, 2027, 10) == 8 and 2027 == 4 * 506 + 3
    assert strings("ABC", 2, "AA") == 8
    assert [n * (n - 1) // 2 for n in range(1, 6)] == [0, 1, 3, 6, 10]


@problem("cp-recursion-1")
def _():
    assert climbs(7, range(1, 8)) == 64
    return climbs(7)


@problem("cp-recursion-2")
def _():
    a = [None, 2, 7]
    while len(a) <= 2027:
        a.append(a[-1] - a[-2])
    assert a[3:7] == [5, -2, -7, -5]
    return a[2027]


@problem("cp-recursion-3")
def _():
    return strings("01", 8, "11")


@problem("cp-recursion-4")
def _():
    assert climbs(8) - climbs(8, broken=(5,)) == 24
    return climbs(8, broken=(5,))


@problem("cp-recursion-5")
def _():
    assert strings("ABC", 5, "AA") == 164
    return strings("ABC", 6, "AA")


@problem("cp-recursion-6")
def _():
    return sum(all(not (s[i] and s[i - 1]) for i in range(8)) for s in product((0, 1), repeat=8))
