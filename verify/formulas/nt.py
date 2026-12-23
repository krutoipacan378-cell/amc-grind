from itertools import product as cart
from math import comb, factorial, gcd, lcm, prod, isqrt

import sympy as sp

from formula import formula

R = range


def f(key, answer, check):
    formula("nt-" + key, answer, check)


divs = lambda n: [d for d in R(1, n + 1) if n % d == 0]
S = lambda n: sum(map(int, str(n)))
alt = lambda n: sum(int(c) * (-1) ** i for i, c in enumerate(reversed(str(n))))
fac = lambda n: sp.factorint(n)
val = lambda n, p: 0 if n % p else 1 + val(n // p, p)
coprime = lambda n: sum(gcd(n, k) == 1 for k in R(1, n + 1))


def legendre(n, p):
    t, q = 0, p
    while q <= n:
        t, q = t + n // q, q * p
    return t


def phi(n):
    x = sp.Integer(n)
    for p in fac(n):
        x *= 1 - sp.Rational(1, p)
    return x


def ab(n, p, m):
    return p ** min(n, m), p ** max(n, m)


f("digits-value", 372, lambda: all(int(f"{a}{b}{c}") == 100 * a + 10 * b + c for a, b, c in cart(R(1, 10), R(10), R(10))))
f("div9", 5723 % 9, lambda: all((n - S(n)) % 9 == 0 and (n - S(n)) % 3 == 0 for n in R(5000)))
f("div11", 9185 % 11, lambda: all((n - alt(n)) % 11 == 0 for n in R(20000)))
f("div8", 7316 % 4, lambda: all((n - n % 10 ** k) % 2 ** k == 0 for n in R(0, 99999, 7) for k in (1, 2, 3)))
f("factorization", 360, lambda: fac(360) == {2: 3, 3: 2, 5: 1} and all(prod(p ** a for p, a in fac(n).items()) == n for n in R(2, 500)))
f("divisor-count", len(divs(360)), lambda: all(len(divs(n)) == prod(a + 1 for a in fac(n).values()) for n in R(2, 500)))
f("divisor-sum", sum(divs(12)), lambda: all(sum(divs(n)) == prod(sum(p ** i for i in R(a + 1)) for p, a in fac(n).items()) for n in R(2, 500)))
f("divisor-product", prod(divs(12)), lambda: all(prod(divs(n)) ** 2 == n ** len(divs(n)) for n in R(1, 300)))
f("odd-divisors", len(divs(36)), lambda: all((isqrt(n) ** 2 == n) == (len(divs(n)) % 2 == 1) for n in R(1, 500)))
f("legendre", len(str(factorial(100))) - len(str(factorial(100)).rstrip("0")), lambda: all(val(factorial(n), p) == legendre(n, p) for n in R(1, 60) for p in (2, 3, 5, 7)))
f("totient", coprime(12), lambda: all(coprime(n) == phi(n) for n in R(2, 300)))
f("gcd-lcm", lcm(12, 18), lambda: all((gcd(a, b), lcm(a, b)) == tuple(prod(ab(val(a, p), p, val(b, p))[i] for p in {*fac(a), *fac(b)}) for i in (0, 1)) for a in R(2, 60) for b in R(2, 60)))
f("gcd-product", lcm(12, 18), lambda: all(gcd(a, b) * lcm(a, b) == a * b for a in R(1, 80) for b in R(1, 80)))
f("euclid", gcd(1001, 990), lambda: all(gcd(a, b) == gcd(a - b, b) for b in R(1, 80) for a in R(b + 1, 120)))
f("division", 47 % 6, lambda: all(sum(a == b * q + r for q in R(60) for r in R(b)) == 1 for a in R(50) for b in R(1, 9)))
f("congruence", 24, lambda: 38 % 12 == 14 % 12 and all((a % m == b % m) == ((a - b) % m == 0) for a in R(-20, 20) for b in R(-20, 20) for m in R(1, 9)))
f("mod-ops", 47 * 38 % 9, lambda: all((a + b) % m == (a % m + b % m) % m and a * b % m == (a % m) * (b % m) % m for a in R(40) for b in R(40) for m in R(1, 9)))
f("mod-power", 10 ** 20 % 9, lambda: all(a ** n % m == (a % m) ** n % m for a in R(30) for n in R(1, 9) for m in R(1, 12)))
f("fermat", 3 ** 100 % 7, lambda: all(a ** (p - 1) % p == 1 for p in (2, 3, 5, 7, 11, 13) for a in R(1, 60) if a % p))
f("last-digit", int(str(7 ** 2027 % 10)), lambda: all(a ** (n + 4) % 10 == a ** n % 10 for a in R(1, 40) for n in R(1, 9)))
f("base", int("213", 5), lambda: all(int(f"{a}{b}{c}", k) == a * k * k + b * k + c for k in R(2, 10) for a, b, c in cart(R(1, k), R(k), R(k))))
f("linear-dio", sum(6 * x + 9 * y == 20 for x in R(-60, 60) for y in R(-60, 60)), lambda: all(any((c - a * x) % b == 0 for x in R(b)) == (c % gcd(a, b) == 0) for a in R(1, 12) for b in R(1, 12) for c in R(0, 30)))
X, Y, A, B = sp.symbols("x y a b")
f("sfft", 1, lambda: sp.expand((X + B) * (Y + A) - (X * Y + A * X + B * Y + A * B)) == 0 and [(x, y) for x in R(1, 20) for y in R(1, 20) if x * y + 2 * x + 3 * y == 9] == [(2, 1)])


def gap(a, b):
    ok = {a * i + b * j for i in R(b + 1) for j in R(a + 1)}
    return max(n for n in R(a * b) if n not in ok)


f("chicken", gap(5, 7), lambda: all(gap(a, b) == a * b - a - b for a in R(2, 12) for b in R(2, 12) if gcd(a, b) == 1))
