from amc import notes, problem


def rep(n, b):
    out = []
    while n:
        n, r = divmod(n, b)
        out.append(r)
    return out[::-1] or [0]


@notes("nt-bases")
def _():
    assert int("213", 5) == 58 and rep(58, 5) == [2, 1, 3]
    assert sum(len(rep(n, 4)) == 3 for n in range(1, 999)) == 48
    assert 1000 == 7 * 142 + 6 and rep(1000, 7)[-1] == 6
    assert int("35", 6) + int("24", 6) == int("103", 6) == 39
    assert rep(25, 2) == [1, 1, 0, 0, 1]
    # Приёмы
    assert [b for b in range(5, 99) if 4 * b + 1 == 3 * (b + 3)] == [8] and int("41", 8) == 33 == 3 * int("13", 8)
    assert [b for b in range(3, 200) if rep(26, b)[-1] == 2] == [3, 4, 6, 8, 12, 24]
    assert int("110", 3) == 12 and int("1234", 8) % 7 == 3
    # Объяснения
    assert int("243", 5) == 73 and int("342", 6) == 134 and int("65", 8) == int("37", 8) + int("26", 8)
    assert int("110001", 3) == 325 and int("110011", 3) == 328 and int("1100100", 3) == 981
    assert int("110001", 2) == 49 and int("110010", 2) == 50 and rep(300, 3) == [1, 0, 2, 0, 1, 0]
    assert int("111111", 3) == 364 and int("110000", 3) == 324


@problem("nt-bases-1")
def _():
    return int("342", 5)


@problem("nt-bases-2")
def _():
    return sum(rep(200, 6))


@problem("nt-bases-3")
def _():
    hits = [b for b in range(8, 36) if int("37", b) + int("26", b) == int("64", b)]
    assert len(hits) == 1
    return hits[0]


@problem("nt-bases-4")
def _():
    return sum(len(rep(n, 5)) == 3 and len(rep(n, 3)) == 4 for n in range(1, 1000))


@problem("nt-bases-5")
def _():
    return sum(rep(100, b)[-1] == 1 for b in range(2, 1000))


@problem("nt-bases-6")
def _():
    sums = {0}
    for k in range(8):
        sums |= {s + 3**k for s in sums}
    return sorted(sums)[50]  # нулевой элемент это пустая сумма


@problem("nt-bases-7")
def _():
    return sum(2 not in rep(n, 3) for n in range(1, 301))
