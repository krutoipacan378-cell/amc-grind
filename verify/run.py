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
    else:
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

for e in errors:
    print("ОШИБКА ", e)
print(f"Проверено задач: {checked}, из них симуляцией: {simulated}. Ошибок: {len(errors)}")
sys.exit(1 if errors else 0)
