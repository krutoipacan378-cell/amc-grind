from math import isqrt, prod

from amc import notes, problem

D = lambda n: [d for d in range(1, n + 1) if n % d == 0]
square = lambda n: isqrt(n) ** 2 == n


@notes("nt-divisors")
def _():
    assert len(D(360)) == 24 and sum(d % 2 == 0 for d in D(360)) == 18
    assert sum(D(12)) == 28 and D(12) == [1, 2, 3, 4, 6, 12] and prod(D(12)) == 1728 == 12**3
    assert len(D(36)) == 9 and D(49) == [1, 7, 49]
    assert next(n for n in range(1, 99) if len(D(n)) == 6) == 12
    assert prod(D(36)) == 36**4 * 6 == 6**9
    # Приёмы
    assert sum(d % 6 == 0 for d in D(360)) == 12
    assert next(n for n in range(1, 99) if len(D(n)) == 8) == 24
    assert [n for n in range(1, 201) if len(D(n)) == 3] == [4, 9, 25, 49, 121, 169]
    assert len(D(18)) == 6 and len(D(18**2)) == 15
    assert len([(a, 36 // a) for a in D(36) if a * a <= 36]) == 5
    # Объяснения
    assert len(D(120)) == 16 and len(D(324)) == len(D(400)) == len(D(16384)) == 15
    assert prod(D(36)) == 2**9 * 3**9 and prod(D(432)) == 2**40 * 3**30
    assert sum(d % 2 for d in D(10800)) == 12


@problem("nt-divisors-1")
def _():
    return len(D(600))


@problem("nt-divisors-2")
def _():
    return sum(D(72))


@problem("nt-divisors-3")
def _():
    return sum(d % 2 == 0 for d in D(2**4 * 3**3 * 5**2))


@problem("nt-divisors-4")
def _():
    return sum(map(square, D(2**6 * 3**5 * 5**2)))


@problem("nt-divisors-5")
def _():
    return next(n for n in range(1, 20000) if len(D(n)) == 15)


@problem("nt-divisors-6")
def _():
    # все n = 2^a 3^b с нужным числом делителей у квадрата
    out = {sum(1 for _ in range((3 * a + 1) * (3 * b + 1))) for a in range(1, 20) for b in range(1, 20)
           if len([(i, j) for i in range(2 * a + 1) for j in range(2 * b + 1)]) == 35}
    assert len(out) == 1
    return out.pop()


@problem("nt-divisors-7")
def _():
    hits = [n for n in range(1, 3000) if prod(D(n)) == 2**18 * 3**12]
    assert len(hits) == 1
    return hits[0]
