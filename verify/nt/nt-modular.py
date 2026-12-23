from amc import notes, problem


@notes("nt-modular")
def _():
    assert 47 % 6 == 5 and -4 % 6 == 2 and 38 % 12 == 14 % 12 == 2 and 47 * 38 % 9 == 4
    assert 6 % 4 == 2 and 3 % 4 != 1 % 4
    assert pow(2, 100) % 7 == 2 and 10**7 % 11 == 10
    assert [{n * n % m for n in range(99)} for m in (3, 4, 8)] == [{0, 1}, {0, 1}, {0, 1, 4}]
    assert 2027 == 4 * 506 + 3
    # Приёмы
    assert (123 * 456 + 789) % 5 == 2 and (123 % 5, 456 % 5, 789 % 5) == (3, 1, 4)
    assert 5**50 % 13 == 12 == 5**2 % 13
    assert [n for n in range(130) if n % 9 == 2 and n % 5 == 3] == [38, 83, 128]
    assert [n for n in range(5) if (n * n + 1) % 5 == 0] == [2, 3]
    assert 100 % 7 == 2
    # Объяснения
    assert 3 * 2027 % 13 == 10 and 47 * 58 % 7 == 3
    assert [(n % 5, n % 7, n % 9) for n in (18, 23, 32, 313)] == [(3, 4, 0), (3, 2, 5), (2, 4, 5), (3, 5, 7)]


@problem("nt-modular-1")
def _():
    h = 5
    for _ in range(1000):
        h = h % 12 + 1
    return h


@problem("nt-modular-2")
def _():
    return 47 * 58 * 69 % 7


@problem("nt-modular-3")
def _():
    out = {(5 * n + 3) % 12 for n in range(1, 2000) if n % 12 == 7}
    assert len(out) == 1
    return out.pop()


@problem("nt-modular-4")
def _():
    return 3**2027 % 13


@problem("nt-modular-5")
def _():
    hits = [n for n in range(1, 315) if (n % 5, n % 7, n % 9) == (3, 4, 5)]
    assert len(hits) == 1
    return hits[0]


@problem("nt-modular-6")
def _():
    return sum((n * n + n + 1) % 7 == 0 for n in range(1, 101))


@problem("nt-modular-7")
def _():
    return int("".join(map(str, range(1, 61)))) % 45
