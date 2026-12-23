import sympy as sp

from amc import notes, problem

x, k = sp.symbols("x k")
R = sp.Rational
roots = lambda e: sp.solve(e, x)
S = sp.simplify


@notes("al-quadratics")
def _():
    assert 5 + 2 == 7 and 5 * 2 == 10 and 25 + 4 == 29 and 125 + 8 == 133 == 343 - 210
    r, s = roots(2 * x**2 - 5 * x + 1)
    assert {S(r), S(s)} == {(5 - sp.sqrt(17)) / 4, (5 + sp.sqrt(17)) / 4} or S((r - s) ** 2 - R(17, 4)) == 0
    r, s = roots(3 * x**2 - 12 * x + 5)
    assert S(r + s) == 4 and S(r * s) == R(5, 3)
    assert roots(x**3 - 6 * x**2 + 11 * x - 6) == [1, 2, 3]
    assert min(n * n - 6 * n + 11 for n in range(-20, 20)) == 2
    r = roots(x**2 - 3 * x + 1)[0]
    assert S(r**2 + 1 / r**2) == 7
    r, s = roots(x**2 - 6 * x + 3)
    assert S(1 / r + 1 / s) == 2
    assert roots(x * (x - 3) - 5 * x) == [0, 8]
    r = roots(x**2 - 3 * x - 1)[0]
    assert S(r**3 - 10 * r - 3) == 0
    assert max((10 + n) * (50 - n) for n in range(-99, 99)) == 900
    assert {a + b for a in range(-6, 7) for b in range(-6, 7) if a * b == 6} == {7, -7, 5, -5}
    # Объяснения
    r = roots(x**2 - 3 * x - 1)[0]
    assert S(r**2 + 1 / r**2) == 11
    r, s = roots(x**2 - 5 * x + 2)
    assert S(r**3 + s**3) == 95


@problem("al-quadratics-1")
def _():
    r, s = roots(x**2 - 7 * x + 5)
    return S(r**2 + s**2)


@problem("al-quadratics-2")
def _():
    return sum(roots((x - 4) * (x + 2) - (x - 4) * (3 * x - 1)))


@problem("al-quadratics-3")
def _():
    r, s = roots(2 * x**2 - 9 * x + 3)
    return S(sp.expand((r + 2) * (s + 2)))


@problem("al-quadratics-4")
def _():
    return len({-(a + b) for a in range(-36, 37) for b in range(-36, 37) if a * b == 36})


@problem("al-quadratics-5")
def _():
    # цена с шагом 0.1, чтобы не пропустить дробный максимум
    p = max((R(n, 10) for n in range(200, 700)), key=lambda p: p * (100 - 2 * (p - 20)))
    return p


@problem("al-quadratics-6")
def _():
    vals = {S(sp.expand(r**3) - sp.radsimp(1 / sp.expand(r**3))) for r in roots(x - 1 / x - 3)}
    assert len(vals) == 1
    return vals.pop()


@problem("al-quadratics-7")
def _():
    r, s = roots(x**2 - 5 * x + 2)
    out = {S(sp.expand(r**3 + 23 * s)), S(sp.expand(s**3 + 23 * r))}
    assert len(out) == 1
    return out.pop()
