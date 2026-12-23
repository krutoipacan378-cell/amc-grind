import sympy as sp

from amc import notes, problem

x, t = sp.symbols("x t", positive=True)
R = sp.Rational


def least(f, v=x):
    """Наименьшее значение гладкой функции на (0, inf): она растёт к обоим концам."""
    assert sp.limit(f, v, 0) == sp.oo and sp.limit(f, v, sp.oo) == sp.oo
    return min(sp.simplify(f.subs(v, c)) for c in sp.solve(sp.diff(f, v), v))


@notes("al-inequalities")
def _():
    assert [n for n in range(-9, 9) if -3 * n < 12][0] == -3
    assert [n for n in range(-9, 9) if 1 < 2 * n + 3 <= 11] == [0, 1, 2, 3, 4]
    assert len([n for n in range(-9, 9) if (n - 1) * (n - 6) < 0]) == 4
    assert min(n * n - 6 * n + 14 for n in range(-9, 9)) == 5
    assert least(x + 36 / x) == 12 and max(a * (10 - a) for a in range(11)) == 25
    y = sp.symbols("y", real=True)
    f = y**2 + (6 - y) ** 2
    assert f.subs(y, sp.solve(sp.diff(f, y))[0]) == 18
    # Приёмы
    assert max(R(n, 4) * (16 - n) for n in range(17)) == 16
    assert least(x + 25 / x) == 10
    assert least((1 + t) * (1 + 4 / t), t) == 9
    assert 16**10 == 2**40 < 3**30 == 27**10
    # Объяснения
    assert least(x + 9 / x) == 6
    assert 2 * R(25, 7) ** 2 == R(1250, 49)


@problem("al-inequalities-1")
def _():
    return sum(bool(3 < R(2 * n + 1, 3) <= 9) for n in range(-50, 50))


@problem("al-inequalities-2")
def _():
    return sum((n - 2) * (n - 9) < 0 for n in range(-50, 50))


@problem("al-inequalities-3")
def _():
    f = x * (24 - 2 * x) / 3
    c = sp.solve(sp.diff(f, x))[0]
    assert sp.diff(f, x, 2) < 0
    return f.subs(x, c)


@problem("al-inequalities-4")
def _():
    return least(4 * x + 9 / x)


@problem("al-inequalities-5")
def _():
    y = sp.symbols("y", real=True)
    f = y**2 + ((25 - 3 * y) / 4) ** 2
    return sp.simplify(f.subs(y, sp.solve(sp.diff(f, y))[0]))


@problem("al-inequalities-6")
def _():
    return sum(n**40 < 5**60 for n in range(-300, 300))


@problem("al-inequalities-7")
def _():
    # выражение зависит только от t = xy: проверяем и минимизируем
    a, b = sp.symbols("a b", positive=True)
    e = sp.expand((a + 9 / b) * (b + 1 / a))
    g = sp.simplify(e.subs(b, t / a))
    assert not g.has(a)
    return least(g, t)
