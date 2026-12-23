from itertools import product as cart
from math import floor
from random import Random
from statistics import median

import sympy as sp

from formula import formula

R, Q = range, sp.Rational
a, b, c, d, x, y, z, n, m, k, p, r, s, t = sp.symbols("a b c d x y z n m k p r s t", positive=True)
zero = lambda e: sp.simplify(sp.expand(e)) == 0
rng = Random(10)
qs = [Q(rng.randint(-30, 30), rng.randint(1, 7)) for _ in R(60)]


def f(key, answer, check):
    formula("al-" + key, answer, check)


f("square-sum", 103 ** 2, lambda: zero((a + b) ** 2 - a ** 2 - 2 * a * b - b ** 2) and zero((a - b) ** 2 - a ** 2 + 2 * a * b - b ** 2))
f("diff-squares", 51 ** 2 - 49 ** 2, lambda: zero(a ** 2 - b ** 2 - (a - b) * (a + b)))
f("cube-sum", 11 ** 3, lambda: zero((a + b) ** 3 - a ** 3 - 3 * a ** 2 * b - 3 * a * b ** 2 - b ** 3))
f("sum-cubes", 8 + 27, lambda: zero(a ** 3 + b ** 3 - (a + b) * (a ** 2 - a * b + b ** 2)))
f("diff-cubes", 64 - 27, lambda: zero(a ** 3 - b ** 3 - (a - b) * (a ** 2 + a * b + b ** 2)))
f("three-square", 1 * 2 + 1 * 3 + 2 * 3, lambda: zero((a + b + c) ** 2 - a ** 2 - b ** 2 - c ** 2 - 2 * (a * b + a * c + b * c)))
f("sum-from-product", 2 ** 2 + 5 ** 2, lambda: zero(x ** 2 + y ** 2 - (x + y) ** 2 + 2 * x * y))
f("reciprocal", sp.simplify(((3 + sp.sqrt(5)) / 2) ** 2 + (2 / (3 + sp.sqrt(5))) ** 2), lambda: zero(x ** 2 + 1 / x ** 2 - (x + 1 / x) ** 2 + 2))
f("discriminant", 1, lambda: sp.discriminant(a * x ** 2 + b * x + c, x) - (b ** 2 - 4 * a * c) == 0)
f("roots", max(sp.solve(x ** 2 - 5 * x + 6, x)), lambda: all(zero(sum(q * ((-b + g * sp.sqrt(b ** 2 - 4 * a * c)) / (2 * a)) ** i for i, q in enumerate((c, b, a)))) for g in (1, -1)))
r1, r2, r3 = sp.symbols("r1:4")
quad = sp.Poly(a * (x - r1) * (x - r2), x).all_coeffs()
cub = sp.Poly(a * (x - r1) * (x - r2) * (x - r3), x).all_coeffs()
f("vieta", sp.simplify(sum(sp.solve(2 * r1 ** 2 - 10 * r1 + 7, r1))), lambda: zero(r1 + r2 + quad[1] / quad[0]) and zero(r1 * r2 - quad[2] / quad[0]))
f("vieta3", sum(sp.solve(x ** 3 - 6 * x ** 2 + 11 * x - 6, x)), lambda: zero(r1 + r2 + r3 + cub[1] / cub[0]) and zero(r1 * r2 + r1 * r3 + r2 * r3 - cub[2] / cub[0]) and zero(r1 * r2 * r3 + cub[3] / cub[0]))
f("vertex", min((v * v - 6 * v + 11) for v in R(-20, 20)), lambda: zero(sp.diff(a * r1 ** 2 + b * r1 + c, r1).subs(r1, -b / (2 * a))))
f("speed", Q(60 * 20, 60), lambda: 60 * Q(20, 60) == 20)
f("avg-speed", Q(120) / (Q(60, 30) + Q(60, 60)), lambda: zero(2 * s / (s / a + s / b) - 2 * a * b / (a + b)))
f("meet", Q(100, 30 + 20), lambda: zero(a * (s / (a + b)) + b * (s / (a + b)) - s) and zero(a * (s / (a - b)) - b * (s / (a - b)) - s))
f("work", 1 / (Q(1, 3) + Q(1, 6)), lambda: zero(sp.solve(t / a + t / b - 1, t)[0] ** -1 - 1 / a - 1 / b))
f("percent", Q(15 * 80, 100), lambda: sum(Q(80, 100) for _ in R(15)) == 12)
f("percent-change", (200 + 20) - Q(220, 10), lambda: zero(a + a * p / 100 - a * (1 + p / 100)))


def grow():
    v = Q(700)
    for i in R(1, 6):
        v += v * Q(7, 100)
        if v != 700 * (1 + Q(7, 100)) ** i:
            return False
    return True


f("compound", 1000 + 100 + 110, grow)
f("mixture", Q(100 * (Q(2, 10) + Q(6, 10)), 5), lambda: Q(100) * (Q(3, 100) * 4 + Q(9, 100) * 2) / 6 == Q(3 * 4 + 9 * 2, 6))
f("mean", Q(8 * 5 + 14, 6), lambda: Q(sum([8] * 5 + [14]), 6) == 9)
f("median", median([2, 3, 7, 8, 100]), lambda: all(sorted(v)[(j + 1) // 2 - 1] == median(v) for j in (1, 3, 5, 7, 9) for v in [[rng.random() for _ in R(j)]]))
f("abs-def", abs(-5), lambda: all(abs(q) == (q if q >= 0 else -q) for q in qs))
f("abs-distance", len(R(-3, 4)), lambda: all(abs(u - v) == max(u, v) - min(u, v) for u in qs for v in qs))
f("abs-less", sum(abs(v - 5) < 3 for v in R(-50, 50)), lambda: all((abs(u - v) < w) == (v - w < u < v + w) for u in qs for v in qs[:20] for w in (1, 5, Q(7, 2))))
f("am-gm", min(u + Q(36, u) for u in R(1, 37)), lambda: zero((a + b) ** 2 / 4 - a * b - (a - b) ** 2 / 4))
f("max-product", max(u * (10 - u) for u in R(11)), lambda: zero((s / 2) ** 2 - a * (s - a) - (a - s / 2) ** 2))
f("pow-mul", 2 ** 7 // 2 ** 4, lambda: zero(a ** m * a ** n - a ** (m + n)) and zero(a ** m / a ** n - a ** (m - n)))
f("pow-pow", 4 ** 5, lambda: all((u ** i) ** j == u ** (i * j) for u in R(1, 7) for i in R(5) for j in R(5)))
f("pow-product", 2 ** 4 * 5 ** 4, lambda: all((u * v) ** j == u ** j * v ** j for u in R(9) for v in R(9) for j in R(6)))
f("pow-negative", Q(2) ** -3, lambda: all(Q(u) ** 0 == 1 and Q(u) ** -j == 1 / Q(u) ** j for u in (-3, 2, 5) for j in R(6)))
f("pow-root", sp.Integer(8) ** Q(2, 3), lambda: all((sp.Integer(u) ** Q(i, j)) ** j == u ** i for u in (2, 3, 8) for i in (1, 2, 3) for j in (2, 3)))
f("root-mul", sp.sqrt(72), lambda: zero(sp.sqrt(a * b) - sp.sqrt(a) * sp.sqrt(b)))
f("conjugate", Q(1, 5), lambda: zero(sp.radsimp(1 / (sp.sqrt(a) + sp.sqrt(b))) - (sp.sqrt(a) - sp.sqrt(b)) / (a - b)))
f("composition", 2 * (4 + 3), lambda: 2 * (4 + 3) != 2 * 4 + 3)
f("coef-sum", sum(sp.Poly((3 * x - 1) ** 4, x).all_coeffs()), lambda: sum(sp.Poly((x - 2) ** 3 * (x + 5), x).all_coeffs()) == (1 - 2) ** 3 * 6)
f("remainder-theorem", sp.rem(x ** 3 + 2 * x, x - 2, x), lambda: all(sp.rem(x ** 4 - 3 * x + 1, x - j, x) == j ** 4 - 3 * j + 1 for j in R(-4, 5)))
seqs = [(u, v, w) for u in R(-3, 4) for v in R(1, 5) for w in R(1, 9)]
ap = lambda u, v, w: [u + v * i for i in R(w)]
gp = lambda u, v, w: [u * v ** i for i in R(w)]
f("arith-n", R(3, 999, 4)[9], lambda: all(ap(u, v, w)[-1] == u + (w - 1) * v for u, v, w in seqs))
f("arith-count", len(R(5, 51, 3)), lambda: all(Q(ap(u, v, w)[-1] - u, v) + 1 == w for u, v, w in seqs))
f("arith-sum", 3 + 7 + 11 + 15, lambda: all(sum(ap(u, v, w)) == Q((u + ap(u, v, w)[-1]) * w, 2) for u, v, w in seqs))
f("sum-n", sum(R(101)), lambda: all(sum(R(j + 1)) == j * (j + 1) // 2 for j in R(60)))
f("sum-odd", sum((1, 3, 5, 7, 9)), lambda: all(sum(R(1, 2 * j, 2)) == j * j for j in R(1, 60)))
f("sum-squares", sum(j * j for j in R(5)), lambda: all(6 * sum(i * i for i in R(j + 1)) == j * (j + 1) * (2 * j + 1) for j in R(60)))
f("sum-cubes-n", 1 + 8 + 27, lambda: all(sum(i ** 3 for i in R(j + 1)) == (j * (j + 1) // 2) ** 2 for j in R(60)))
f("geom-n", gp(3, 2, 6)[-1], lambda: all(gp(u, v, w)[-1] == u * v ** (w - 1) for u, v, w in seqs))
f("geom-sum", 1 + 2 + 4 + 8 + 16, lambda: all(sum(gp(u, v, w)) * (v - 1) == u * (v ** w - 1) for u, v, w in seqs if v != 1))
f("geom-inf", sp.summation(Q(1, 2) ** k, (k, 0, sp.oo)), lambda: all(sp.summation(q ** k, (k, 0, sp.oo)) == 1 / (1 - q) for q in (Q(1, 3), Q(-2, 5), Q(9, 10))))
f("telescoping", Q(1, 2) + Q(1, 6) + Q(1, 12), lambda: zero(1 / (n * (n + 1)) - 1 / n + 1 / (n + 1)))
f("floor-def", floor(-2.5), lambda: all(floor(q) <= q < floor(q) + 1 for q in qs))
f("frac-part", Q(37, 10) - 3, lambda: all(0 <= q - floor(q) < 1 for q in qs))
f("log-def", next(j for j in R(9) if 2 ** j == 8), lambda: all(sp.log(u ** j, u) == j for u in (2, 3, 10) for j in R(1, 5)))
f("log-sum", next(j for j in R(9) if 6 ** j == 36), lambda: zero(sp.expand_log(sp.log(x * y) / sp.log(a)) - sp.log(x) / sp.log(a) - sp.log(y) / sp.log(a)))
