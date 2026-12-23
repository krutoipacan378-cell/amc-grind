from itertools import combinations
from math import factorial

from sympy import factorint, isprime, primerange

from amc import notes, problem


def is_prime(n):
    return n > 1 and all(n % d for d in range(2, n))


@notes("nt-primes")
def _():
    assert [p for p in range(50) if is_prime(p)] == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
    assert sum(map(is_prime, range(101))) == 25
    assert 3 * 17 == 51 and 7 * 13 == 91 and is_prime(97)
    assert factorint(360) == {2: 3, 3: 2, 5: 1}
    assert 2**4 * 3**2 == 144 == 12**2 and 2**3 * 3**3 == 216 == 6**3
    s = str(factorial(100))
    assert len(s) - len(s.rstrip("0")) == 24
    assert [p for p in range(33) if is_prime(p) and is_prime(33 - p)] == [2, 31]
    # Приёмы
    assert [c for c in combinations(primerange(30), 3) if sum(c) == 30] == [(2, 5, 23), (2, 11, 17)]
    assert 8400 == 2**4 * 3 * 5**2 * 7
    assert next(n for n in range(1, 99) if (90 * n) ** 0.5 % 1 == 0) == 10
    assert [n for n in range(1, 500) if isprime(n * n - 1)] == [2]
    assert 899 == 29 * 31
    # Объяснения
    assert 504 * 14 == 84**2
    assert sum(is_prime(q) for q in range(3, 51)) == 14 and sum(is_prime(q) for q in range(5, 34)) == 9
    assert all(1 + 2 + 37 == 2 + 5 + 33 == 2 + 13 + 25 == 2 + 19 + 19 == 40 for _ in [0])


@problem("nt-primes-1")
def _():
    return sum(p for p in range(2, 1261) if 1260 % p == 0 and is_prime(p))


@problem("nt-primes-2")
def _():
    return sum(is_prime(n) for n in range(51, 80))


@problem("nt-primes-3")
def _():
    hits = {a * b * c for a, b, c in combinations([p for p in range(40) if is_prime(p)], 3) if a + b + c == 40}
    assert len(hits) == 1
    return hits.pop()


@problem("nt-primes-4")
def _():
    cubes = {k**3 for k in range(1, 500)}
    return next(n for n in range(1, 10**6) if 504 * n in cubes)


@problem("nt-primes-5")
def _():
    n, k = factorial(50), 0
    while n % 12 == 0:
        n, k = n // 12, k + 1
    return k


@problem("nt-primes-6")
def _():
    ps = [p for p in range(101) if is_prime(p)]
    return len({p * q for p, q in combinations(ps, 2) if p * q <= 100})


@problem("nt-primes-7")
def _():
    return sum(n for n in range(1, 5000) if isprime(n * n - 22 * n + 96))
