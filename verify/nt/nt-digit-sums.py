from amc import notes, problem

S = lambda n: sum(map(int, str(n)))


@notes("nt-digit-sums")
def _():
    assert S(583) == 16 and 583 - 16 == 567 == 9 * 63
    assert [n for n in range(10, 100) if n == 7 * S(n)] == [21, 42, 63, 84]
    assert 82 - 28 == 54 == 9 * 6 and 731 - 137 == 594 == 99 * 6
    assert 47 + 85 == 132 and S(47) + S(85) - 18 == S(132) == 6
    assert S(10**5 - 1) == 45
    ok = [n for n in range(1000) if S(n) == 25]
    assert ok[0] == 799 and ok[-1] == 997
    assert sum(map(S, range(100))) == 900
    # Приёмы
    assert [n for n in range(1, 126) if n + S(n) == 125] == [121]
    assert S(10**15 - 58) == 123
    assert sum(str(n).count("7") for n in range(1, 1000)) == 300
    assert S(3999) == 30 and S(4000) == 4
    assert sum(S(3 * n) == 3 * S(n) for n in range(10, 100)) == 12
    # Объяснения
    assert next(n for n in range(1, 9999) if S(n) == 24) == 699
    assert all(S(n) == 24 and n % 5 == 0 for n in (1995, 2895, 6990, 9915))
    assert 10**4 - 37 == 9963 and 2007 + S(2007) == 2016 and S(105) * 2 == 12 and S(210) == 3


@problem("nt-digit-sums-1")
def _():
    return sum(n == 4 * S(n) for n in range(10, 100))


@problem("nt-digit-sums-2")
def _():
    return S(10**30 - 37)


@problem("nt-digit-sums-3")
def _():
    return S(int("".join(map(str, range(1, 101)))))


@problem("nt-digit-sums-4")
def _():
    return next(n for n in range(5, 10**5, 5) if S(n) == 24)


@problem("nt-digit-sums-5")
def _():
    return sum(n for n in range(1, 2028) if n + S(n) == 2027)


@problem("nt-digit-sums-6")
def _():
    # n = (любое начало, не на 9) + k девяток: строим по примеру на каждое k и собираем суммы у n + 1
    out = set()
    for k in range(0, 12):
        rest = 100 - 9 * k
        n = int("1" * rest + "0" + "9" * k)
        assert S(n) == 100
        out.add(S(n + 1))
    # маленький случай перебором: сумма 20 даёт 20 // 9 + 1 значений
    assert len({S(n + 1) for n in range(10**5) if S(n) == 20}) == 3
    assert all(S(n + 1) == S(n) + 1 - 9 * (len(str(n)) - len(str(n).rstrip("9"))) for n in range(1, 50000))
    return len(out)


@problem("nt-digit-sums-7")
def _():
    return sum(S(2 * n) == 2 * S(n) for n in range(100, 1000))
