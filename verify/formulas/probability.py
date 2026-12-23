from fractions import Fraction as Q
from itertools import product as cart
from math import comb

import sympy as sp

from formula import formula

D = range(1, 7)
D2 = list(cart(D, D))


def f(key, answer, check):
    formula("probability-" + key, answer, check)


def P(space, ok, given=lambda w: True):
    w = [x for x in space if given(x)]
    return Q(sum(map(ok, w)), len(w))


def success(n, p, ok):
    """Перебор всех цепочек успех/неудача с их вероятностями."""
    t = Q(0)
    for c in cart((0, 1), repeat=n):
        if ok(sum(c)):
            t += p ** sum(c) * (1 - p) ** (n - sum(c))
    return t


PS = [Q(1, 2), Q(1, 3), Q(3, 4)]
balls = [(i, j) for i in range(5) for j in range(5) if i != j]
even, three = (lambda x: x % 2 == 0), (lambda x: x % 3 == 0)
p, T, t, r, u = sp.symbols("p T t r u", positive=True)
E = lambda xs: Q(sum(xs), len(xs))

f("classic", P(D2, lambda w: sum(w) == 7), lambda: P(D, even) == Q(3, 6))
f("opposite", P(D, lambda x: x != 6), lambda: all(P(D2, lambda w: sum(w) == s) == 1 - P(D2, lambda w: sum(w) != s) for s in range(2, 13)))
f("or", P(D, lambda x: even(x) or three(x)), lambda: P(D2, lambda w: even(w[0]) or three(sum(w))) == P(D2, lambda w: even(w[0])) + P(D2, lambda w: three(sum(w))) - P(D2, lambda w: even(w[0]) and three(sum(w))))
f("independent", P(cart((0, 1), D), lambda w: w == (1, 6)), lambda: P(D2, lambda w: even(w[0]) and three(w[1])) == P(D, even) * P(D, three))
f("dependent", P(balls, lambda w: max(w) < 3), lambda: P(balls, lambda w: max(w) < 3) == P(balls, lambda w: w[0] < 3) * P(balls, lambda w: w[1] < 3, lambda w: w[0] < 3))
f("conditional", P(D, lambda x: x == 6, even), lambda: P(D2, lambda w: sum(w) == 8, lambda w: even(w[0])) == P(D2, lambda w: sum(w) == 8 and even(w[0])) / P(D2, lambda w: even(w[0])))
f("exactly-k", success(4, Q(1, 2), lambda s: s == 2), lambda: all(success(n, q, lambda s: s == k) == comb(n, k) * q ** k * (1 - q) ** (n - k) for q in PS for n in range(1, 6) for k in range(n + 1)))
f("at-least-one-p", P(D2, lambda w: 6 in w), lambda: all(success(n, q, lambda s: s > 0) == 1 - (1 - q) ** n for q in PS for n in range(1, 7)))
f("expected", E([10, 0, 0, 0, 0]), lambda: E([1, 1, 4, 9]) == 1 * Q(2, 4) + 4 * Q(1, 4) + 9 * Q(1, 4))
f("linearity", E([a + b for a, b in D2]), lambda: E([a * a + (a + b) for a, b in D2]) == E([a * a for a, _ in D2]) + E([a + b for a, b in D2]))
f("successes", sum(Q(comb(10, k), 1024) * k for k in range(11)), lambda: all(sum(k * success(n, q, lambda s: s == k) for k in range(n + 1)) == n * q for q in PS for n in range(1, 7)))


def wait():
    # E = сумма n p (1-p)^(n-1); проверяем, что частичная сумма с точным хвостом даёт 1/p
    for q in PS:
        n = 12
        head = sum(k * q * (1 - q) ** (k - 1) for k in range(1, n + 1))
        if head + (1 - q) ** n * (n + 1 / q) != 1 / q:
            return False
    return True


f("waiting", 6, wait)
f("length", sp.Rational(3, 10), lambda: sp.integrate(1, (u, 0, 3)) / sp.integrate(1, (u, 0, 10)) == sp.Rational(3, 10))
f("area", sp.pi / 4, lambda: sp.simplify(2 * sp.integrate(sp.sqrt(1 - u ** 2), (u, -1, 1)) - sp.pi) == 0)
# не встретятся: два прямоугольных треугольника с катетом T - t
f("meeting", 1 - Q(45, 60) ** 2, lambda: sp.simplify(1 - 2 * sp.integrate(T - t - r, (r, 0, T - t)) / T ** 2 - (1 - ((T - t) / T) ** 2)) == 0)
