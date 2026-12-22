"""Перевод варианта ответа из TeX в sympy. Всё непонятное - ошибка, а не догадка."""
import re
import sympy as sp


def _group(s, i):
    """Аргумент TeX-команды, начиная с позиции i."""
    while s[i] == " ":
        i += 1
    if s[i] != "{":
        return s[i], i + 1
    depth, j = 0, i
    while True:
        depth += {"{": 1, "}": -1}.get(s[j], 0)
        j += 1
        if depth == 0:
            return s[i + 1:j - 1], j


def _conv(s):
    out, i = "", 0
    while i < len(s):
        m = re.match(r"\\[dt]?frac", s[i:])
        if m:
            a, i = _group(s, i + m.end())
            b, i = _group(s, i)
            out += f"(({_conv(a)})/({_conv(b)}))"
        elif re.match(r"\\[dt]?binom", s[i:]):
            a, i = _group(s, i + s[i:].index("binom") + 5)
            b, i = _group(s, i)
            out += f"binomial({_conv(a)},{_conv(b)})"
        elif s.startswith(r"\sqrt", i):
            i += 5
            n = "2"
            if s[i] == "[":
                j = s.index("]", i)
                n, i = s[i + 1:j], j + 1
            a, i = _group(s, i)
            out += f"(({_conv(a)})**(Rational(1,{n})))"
        elif s.startswith("^", i):
            a, i = _group(s, i + 1)
            out += f"**({_conv(a)})"
        else:
            out += s[i]
            i += 1
    return out


def parse_option(text):
    """Число -> sympy, иначе строка без разметки."""
    s = text.strip()
    m = re.fullmatch(r"\$([^$]+)\$(?:\s+[a-zA-Z ]+)?", s)
    if not m:
        return s
    t = m.group(1)
    t = t.replace("{,}", "").replace(r"\pi", "(pi)").replace(r"\cdot", "*").replace(r"\,", " ")
    t = t.replace(r"\%", "").replace(r"^\circ", "").replace(r"^{\circ}", "")
    t = re.sub(r"\\text\{[^}]*\}", "", t)
    e = _conv(t).strip()
    e = re.sub(r"(\d+)!", r"factorial(\1)", e)
    e = e.replace(":", "/")
    if "\\" in e or "=" in e or re.search(r"[a-zA-Z]", re.sub(r"Rational|pi|binomial|factorial", "", e)):
        return s
    e = re.sub(r"(?<=[\d)])\s*(?=\()", "*", e)
    return sp.sympify(e, locals={"Rational": sp.Rational, "pi": sp.pi}, rational=True)


def same(value, option):
    """Совпадает ли вычисленное значение с вариантом."""
    if isinstance(value, str) or isinstance(option, str):
        return str(value).strip() == str(option).strip()
    if isinstance(value, float):
        raise TypeError("ответ должен быть точным, не float")
    return sp.simplify(sp.sympify(value) - option) == 0
