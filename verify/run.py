"""Проверка всего контента. Ненулевой код выхода останавливает сборку сайта."""
import importlib.util
import json
import math
import pathlib
import random
import re
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE / "lib"))
import sympy as sp  # noqa: E402
import amc  # noqa: E402
from tex import parse_option, same  # noqa: E402

RUNS = 60_000
content = json.loads((HERE / ".out" / "content.json").read_text(encoding="utf-8"))
only = set(sys.argv[1:])
errors, checked, simulated = [], 0, 0

for slug, topic in content.items():
    if only and slug not in only:
        continue
    path = HERE / topic["block"] / f"{slug}.py"
    if not path.exists():
        errors.append(f"{slug}: нет скрипта {path.relative_to(HERE.parent)}")
        continue
    spec = importlib.util.spec_from_file_location(slug.replace("-", "_"), path)
    spec.loader.exec_module(importlib.util.module_from_spec(spec))

    if slug in amc.NOTES:
        try:
            amc.NOTES[slug]()
        except AssertionError as e:
            line = e.__traceback__.tb_next.tb_lineno
            errors.append(f"{slug}: пример в конспекте не сошёлся ({path.name}:{line}) {e}")
    elif "notes" in topic:
        errors.append(f"{slug}: нет проверки примеров конспекта")

    for p in topic["problems"]:
        pid = p["id"]
        if pid not in amc.PROBLEMS:
            errors.append(f"{pid}: нет проверки ответа")
            continue
        opts = {o["key"]: parse_option(o["text"]) for o in p["options"]}
        try:
            value = amc.PROBLEMS[pid]()
            hits = [k for k, v in opts.items() if same(value, v)]
        except Exception as e:  # noqa: BLE001
            errors.append(f"{pid}: {type(e).__name__}: {e}")
            continue
        if hits != [p["answer"]]:
            errors.append(f"{pid}: вычислено {value}, отмечен {p['answer']} = {opts[p['answer']]}, совпали {hits}")
        nums = [v for v in opts.values() if not isinstance(v, str)]
        if len(nums) == 5 and any(sp.N(a) >= sp.N(b) for a, b in zip(nums, nums[1:])):
            errors.append(f"{pid}: варианты не по возрастанию или повторяются")
        # «Это $выражение$» в объяснении ошибки должно давать именно этот вариант
        for o in p["options"]:
            m = re.match(r"Это (\$[^$]+\$)", o.get("mistake") or "")
            v = parse_option(m.group(1)) if m else ""
            if not isinstance(v, str) and not same(v, opts[o["key"]]):
                errors.append(f"{pid} {o['key']}: в объяснении {v}, вариант {opts[o['key']]}")
        bare = next(o["text"] for o in p["options"] if o["key"] == p["answer"]).strip("$ ")
        if bare.split("$")[0] not in p["solution"]:
            errors.append(f"{pid}: в решении нет ответа «{bare}»")
        checked += 1

        needs_sim = re.search(r"probability|expected|on average", p["statement"], re.I)
        if needs_sim and pid not in amc.SIMULATIONS:
            errors.append(f"{pid}: вероятность без симуляции")
        if pid in amc.SIMULATIONS:
            rng = random.Random(pid)
            xs = [float(amc.SIMULATIONS[pid](rng)) for _ in range(RUNS)]
            mean = sum(xs) / RUNS
            se = math.sqrt(sum((x - mean) ** 2 for x in xs) / RUNS / RUNS)
            want = float(opts[p["answer"]])
            if abs(mean - want) > 5 * se + 1e-9:
                errors.append(f"{pid}: симуляция {mean:.4f}, ответ {want:.4f}")
            simulated += 1

ids = [p["id"] for t in content.values() for p in t["problems"]]
for d in {i for i in ids if ids.count(i) > 1}:
    errors.append(f"{d}: повтор id")
for extra in set(amc.PROBLEMS) - set(ids):
    errors.append(f"{extra}: проверка есть, задачи нет")

# --- справочник формул
import formula as fm  # noqa: E402

# Примеры пишут округление вниз и модуль, в вариантах задач их нет
def number(part):
    t = part.replace(r"\left", "").replace(r"\right", "").replace(r"\,", " ").strip()
    while (m := re.search(r"\\lfloor((?:(?!\\lfloor|\\rfloor).)*)\\rfloor", t)):
        t = t[:m.start()] + str(sp.floor(parse_option(f"${m.group(1).strip()}$"))) + t[m.end():]
    v = None if not t or "%" in t else parse_option(f"${t}$")
    return v if isinstance(v, sp.Expr) else None


formulas = 0
if not only or "formulas" in only:
    for sec, groups in json.loads((HERE / ".out" / "formulas.json").read_text(encoding="utf-8")).items():
        spec = importlib.util.spec_from_file_location(f"formulas_{sec}", HERE / "formulas" / f"{sec}.py")
        spec.loader.exec_module(importlib.util.module_from_spec(spec))
        for x in (x for g in groups for x in g["items"]):
            answer, check = fm.FORMULAS.pop(x["id"], (None, None))
            if check is None:
                errors.append(f"{x['id']}: нет проверки формулы")
                continue
            try:
                if not check():
                    errors.append(f"{x['id']}: формула неверна")
                last = None
                for seg in re.findall(r"\$([^$]+)\$", x["example"]):
                    vals = [v for v in map(number, re.split(r"(?<![<>!])=", seg)) if v is not None]
                    if any(not same(v, vals[0]) for v in vals):
                        errors.append(f"{x['id']}: в примере не сходится «{seg}»")
                    last = vals[-1] if vals else last
                if last is None or not same(sp.nsimplify(answer), last):
                    errors.append(f"{x['id']}: в примере {last}, вычислено {answer}")
            except Exception as e:  # noqa: BLE001
                errors.append(f"{x['id']}: {type(e).__name__}: {e}")
            formulas += 1
    errors += [f"{k}: проверка есть, формулы нет" for k in fm.FORMULAS]

for e in errors:
    print("ОШИБКА ", e)
print(f"Проверено задач: {checked}, из них симуляцией: {simulated}. Формул: {formulas}. Ошибок: {len(errors)}")
sys.exit(1 if errors else 0)
