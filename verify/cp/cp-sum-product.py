from itertools import combinations, permutations, product

from amc import notes, problem


def digits(n):
    return [int(c) for c in str(n)]


@notes("cp-sum-product")
def _():
    # Конспект
    assert len(list(product(range(3), range(4), range(2)))) == 24
    assert 5 + 3 == 8
    assert len([(a, b) for a in range(3) for b in range(2)] + ["direct"]) == 7
    assert len(list(product(range(10), repeat=3))) == 1000
    assert len(list(permutations(range(10), 3))) == 720
    assert len(range(100, 1000)) == 900
    assert len([n for n in range(100) if 17 <= n <= 23]) == 7
    assert len([n for n in range(10, 51) if n % 3 == 0]) == 13 and 50 // 3 == 16 and 9 // 3 == 3
    assert sum(len(list(combinations(range(5), k))) for k in range(6)) == 32
    # Приёмы
    distinct = [n for n in range(100, 1000) if len(set(str(n))) == 3]
    assert len([n for n in distinct if n % 2]) == 320
    assert len([n for n in distinct if n % 10 == 0]) == 72
    assert len([n for n in distinct if n % 10 in (2, 4, 6, 8)]) == 256
    assert len([n for n in distinct if n % 2 == 0]) == 328
    assert len(set(product(range(3), repeat=4))) == 81 and 4**3 == 64
    assert len([n for n in range(100, 1000) if digits(n)[1] > digits(n)[2]]) == 405
    assert 2 * 3 + 1 * 4 == 10
    ring = [c for c in product(range(3), repeat=4) if all(c[i] != c[(i + 1) % 4] for i in range(4))]
    assert len(ring) == 18 and len([c for c in ring if c[0] == c[2]]) == 12


@problem("cp-sum-product-1")
def _():
    return len(set(product("abcd", range(5), ["s1", "s2", "s3", None])))


@problem("cp-sum-product-2")
def _():
    roads = [("A", "B")] * 3 + [("B", "C")] * 4 + [("A", "C")] * 2

    def walk(town, seen):
        if town == "C":
            return 1
        total = 0
        for a, b in roads:
            for x, y in ((a, b), (b, a)):
                if x == town and y not in seen:
                    total += walk(y, seen | {y})
        return total

    return walk("A", {"A"})


@problem("cp-sum-product-3")
def _():
    return sum(1 for n in range(100, 1000) if n % 2 == 0 and max(digits(n)) <= 5)


@problem("cp-sum-product-4")
def _():
    return sum(1 for n in range(1000, 10000) if n % 5 == 0 and len(set(str(n))) == 4)


@problem("cp-sum-product-5")
def _():
    return sum(1 for a, b, c, d in product(range(4), repeat=4) if a != b and b != c and c != d and d != a)


@problem("cp-sum-product-6")
def _():
    # подмножества как битовые маски
    return sum(1 for a in range(32) for b in range(32) if a & b == a)


@problem("cp-sum-product-7")
def _():
    return sum(1 for n in range(1000, 10000) if len(set(str(n))) == 4 and n // 1000 > n % 10)
