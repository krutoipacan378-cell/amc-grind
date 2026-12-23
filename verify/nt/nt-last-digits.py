from amc import notes, problem

u = lambda a, n: a**n % 10


@notes("nt-last-digits")
def _():
    assert 137 * 248 % 10 == 6 and u(7, 50) == 9
    rings = {2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 7: [7, 9, 3, 1], 8: [8, 4, 2, 6]}
    assert all([u(a, k) for k in range(1, 5)] == r for a, r in rings.items())
    assert all(u(a, n + 4) == u(a, n) for a in range(10) for n in range(1, 30))
    assert all(u(a, n) == a for a in (0, 1, 5, 6) for n in range(1, 30))
    assert u(4, 31) == 4 and u(9, 100) == 1 and u(3, 20) == 1
    assert 7**4 == 2401 and 7**40 % 100 == 1 and pow(3, 5**10, 10) == 3
    # Приёмы
    assert u(8, 2027) == 2 and 11 * 13 * 15 * 17 * 19 % 10 == 5
    assert sum(n * n % 10 for n in range(1, 11)) == 45 and sum(n * n for n in range(1, 31)) % 10 == 5
    assert 7**42 % 100 == 49 and 76 * 76 % 100 == 76
    assert sum(n * n % 10 == n % 10 for n in range(1, 101)) == 40
    # Объяснения
    assert 7 * 2026 % 10 == 2 and 7 * 2027 == 14189 and sum(range(38)) == 703 and 37**2 == 1369
    assert sum(n * n for n in range(1, 37)) % 10 == 6 and sum(n * n for n in range(31, 38)) % 10 == 0
    assert 2**18 % 10 == 4 and all(n**5 % 10 == n % 10 for n in range(101))
    assert [6**n % 100 // 10 for n in (2027, 2028, 2029, 2025, 2026)] == [3, 1, 9, 7, 5]
    assert (6**3, 6**4, 6**5, 6**6) == (216, 1296, 7776, 46656)


@problem("nt-last-digits-1")
def _():
    return 7**2026 % 10


@problem("nt-last-digits-2")
def _():
    return (3**44 + 8**27) % 10


@problem("nt-last-digits-3")
def _():
    return sum(n * n for n in range(1, 38)) % 10


@problem("nt-last-digits-4")
def _():
    return 7**2027 % 100


@problem("nt-last-digits-5")
def _():
    return 2 ** (3**6) % 10


@problem("nt-last-digits-6")
def _():
    return sum(str(n)[-1] == str(n**3)[-1] for n in range(1, 101))


@problem("nt-last-digits-7")
def _():
    return 6**2027 // 10 % 10
