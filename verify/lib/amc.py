"""Регистрация проверок. Каждая функция считает ответ НЕЗАВИСИМО от решения в приложении."""
PROBLEMS, SIMULATIONS, NOTES = {}, {}, {}


def _register(store, key):
    def deco(fn):
        if key in store:
            raise ValueError(f"повторная проверка {key}")
        store[key] = fn
        return fn
    return deco


def problem(pid):
    """Точный ответ: перебор, fractions или sympy. Возвращает число, sympy-выражение или строку."""
    return _register(PROBLEMS, pid)


def simulate(pid):
    """Оценка вероятности или матожидания: функция получает random.Random, возвращает исход одного опыта."""
    return _register(SIMULATIONS, pid)


def notes(slug):
    """assert-ы для всех численных примеров конспекта и приёмов темы."""
    return _register(NOTES, slug)
