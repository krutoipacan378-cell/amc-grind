from itertools import combinations, permutations, product as cart
from math import comb, factorial as F, floor, perm

import sympy as sp

from formula import formula

R = range
subsets = lambda n: [s for k in R(n + 1) for s in combinations(R(n), k)]


def f(key, answer, check):
    formula("counting-" + key, answer, check)


def rounds(n):
    return len({min(p[i:] + p[:i] for i in R(n)) for p in permutations(R(n))})


def near(n):
    return sum(abs(p.index(0) - p.index(1)) == 1 for p in permutations(R(n)))


def walks(a, b):
    return 1 if 0 in (a, b) else walks(a - 1, b) + walks(a, b - 1)


def give(n, k, low):
    return sum(sum(c) == n for c in cart(R(low, n + 1), repeat=k))


def split(k):
    return len({frozenset([c, tuple(x for x in R(2 * k) if x not in c)]) for c in combinations(R(2 * k), k)})


def rects(m, n):
    return sum(1 for a, b in combinations(R(m + 1), 2) for c, d in combinations(R(n + 1), 2))


def squares(n):
    return sum(1 for a, b in combinations(R(n + 1), 2) for c, d in combinations(R(n + 1), 2) if b - a == d - c)


def regions(n):
    """Прямые y = i x + i^2: каждая новая добавляет 1 + число новых точек пересечения."""
    total, seen = 1, []
    for i in R(1, n + 1):
        total += 1 + len({sp.Rational(j * j - i * i, i - j) for j in seen})
        seen.append(i)
    return total


def ladder(n):
    return 1 if n in (0, 1) else sum(ladder(n - s) for s in (1, 2))


f("product", len(list(cart(R(3), R(4), R(2)))), lambda: all(len(list(cart(R(a), R(b), R(c)))) == a * b * c for a in R(1, 5) for b in R(1, 5) for c in R(1, 5)))
f("sum", 8, lambda: len([*R(5), *R(10, 13)]) == 5 + 3)
f("repeat", len(list(cart(R(10), repeat=3))), lambda: all(len(list(cart(R(n), repeat=k))) == n ** k for n in R(1, 5) for k in R(1, 5)))
f("digits", sum(len(str(x)) == 3 for x in R(5000)), lambda: all(sum(len(str(x)) == k for x in R(1, 10 ** 5)) == 9 * 10 ** (k - 1) for k in R(1, 6)))
f("range", len(R(17, 24)), lambda: all(len([x for x in R(99) if a <= x <= b]) == b - a + 1 for a in R(30) for b in R(a, 40)))
f("multiples", sum(x % 3 == 0 for x in R(10, 51)), lambda: all(sum(x % k == 0 for x in R(a, b + 1)) == b // k - (a - 1) // k for k in R(1, 9) for a in R(1, 20) for b in R(a, 40)))
f("subsets", len(subsets(5)), lambda: all(len(subsets(n)) == 2 ** n for n in R(9)))
f("factorial", len(list(permutations(R(5)))), lambda: all(len(list(permutations(R(n)))) == F(n) for n in R(8)))
f("arrange", len(list(permutations(R(8), 3))), lambda: all(len(list(permutations(R(n), k))) == F(n) // F(n - k) for n in R(8) for k in R(n + 1)))
f("identical", len(set(permutations("LEVEL"))), lambda: all(len(set(permutations("A" * a + "B" * b + "C"))) == F(a + b + 1) // F(a) // F(b) for a in R(1, 4) for b in R(1, 4)))
f("circle", rounds(5), lambda: all(rounds(n) == F(n - 1) for n in R(1, 7)))
f("adjacent", near(5), lambda: all(near(n) == 2 * F(n - 1) for n in R(2, 8)))
f("choose", len(list(combinations(R(5), 2))), lambda: all(len(list(combinations(R(n), k))) == F(n) // F(k) // F(n - k) for n in R(9) for k in R(n + 1)))
f("symmetry", len(list(combinations(R(10), 8))), lambda: all(comb(n, k) == comb(n, n - k) for n in R(20) for k in R(n + 1)))
f("groups", len(list(cart(combinations(R(5), 2), combinations(R(4), 1)))), lambda: sum(sum(x < 5 for x in c) == 2 for c in combinations(R(9), 3)) == comb(5, 2) * comb(4, 1))
f("handshakes", len(list(combinations(R(6), 2))), lambda: all(len(list(combinations(R(n), 2))) == n * (n - 1) // 2 for n in R(12)))
f("diagonals", sum((b - a) not in (1, 5) for a, b in combinations(R(6), 2)), lambda: all(sum((b - a) not in (1, n - 1) for a, b in combinations(R(n), 2)) == n * (n - 3) // 2 for n in R(3, 12)))
f("paths", walks(3, 2), lambda: all(walks(a, b) == comb(a + b, b) for a in R(7) for b in R(7)))
f("teams", split(3), lambda: all(2 * split(k) == comb(2 * k, k) for k in R(1, 5)))
f("complement", sum(abs(p.index(0) - p.index(1)) > 1 for p in permutations(R(5))), lambda: 120 - near(5) == 72)
f("at-least-one", sum(0 in c for c in cart(R(2), repeat=4)), lambda: all(sum(0 in c for c in cart(R(k), repeat=n)) == k ** n - (k - 1) ** n for k in R(1, 5) for n in R(1, 6)))
f("union2", 22, lambda: all(len(set(a) | set(b)) == len(a) + len(b) - len(set(a) & set(b)) for a in subsets(5) for b in subsets(5)))


def three():
    ss = [set(s) for s in subsets(4)]
    return all(len(a | b | c) == len(a) + len(b) + len(c) - len(a & b) - len(a & c) - len(b & c) + len(a & b & c) for a in ss for b in ss for c in ss)


f("union3", sum(any(x % d == 0 for d in (2, 3, 5)) for x in R(1, 31)), three)
f("stars", give(5, 3, 0), lambda: all(give(n, k, 0) == comb(n + k - 1, k - 1) for n in R(1, 6) for k in R(1, 5)))
f("stars-positive", give(5, 3, 1), lambda: all(give(n, k, 1) == comb(n - 1, k - 1) for n in R(1, 7) for k in R(1, 5)))
a, b, x = sp.symbols("a b x")
f("binomial-term", sp.expand((x + 2) ** 5).coeff(x, 3), lambda: all(sp.expand((a + b) ** n - sum(comb(n, k) * a ** (n - k) * b ** k for k in R(n + 1))) == 0 for n in R(7)))
f("pascal", comb(5, 2), lambda: all(comb(n, k) == comb(n - 1, k - 1) + comb(n - 1, k) for n in R(1, 15) for k in R(1, n + 1)))
f("row-sum", sum(comb(4, k) for k in R(5)), lambda: all(sum(comb(n, k) for k in R(n + 1)) == 2 ** n for n in R(15)))
f("hockey", sum(comb(i, 2) for i in R(2, 6)), lambda: all(sum(comb(i, r) for i in R(r, n + 1)) == comb(n + 1, r + 1) for r in R(6) for n in R(r, 12)))
f("stairs", ladder(5), lambda: all(sum(sum(c) == n for k in R(n + 1) for c in cart((1, 2), repeat=k)) == ladder(n) for n in R(1, 11)) and all(ladder(n) == ladder(n - 1) + ladder(n - 2) for n in R(3, 12)))
f("plane", regions(4), lambda: all(regions(n) == n * (n + 1) // 2 + 1 for n in R(8)))
f("rectangles", rects(2, 3), lambda: all(rects(m, n) == comb(m + 1, 2) * comb(n + 1, 2) for m in R(1, 7) for n in R(1, 7)))
f("squares", squares(3), lambda: all(6 * squares(n) == n * (n + 1) * (2 * n + 1) for n in R(1, 9)))
