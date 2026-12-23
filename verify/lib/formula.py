"""Проверка формул: каждая формула сверяется независимо (перебор, геометрия, sympy), пример считается заново."""
FORMULAS = {}


def formula(key, answer, check):
    """answer: ответ примера, посчитанный здесь; check(): истинность самой формулы."""
    if key in FORMULAS:
        raise ValueError(f"повторная проверка {key}")
    FORMULAS[key] = (answer, check)
