/* Только для макетов: значки, навигация, KaTeX, поведение вариантов ответа.
   В приложении это станет React-компонентами; разметка и логика здесь служат образцом.
   Тема: ?theme=dark или ?theme=light. */
(() => {
  const params = new URLSearchParams(location.search);
  if (params.get("theme")) document.documentElement.dataset.theme = params.get("theme");

  const P = {
    today: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',
    map: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="6" cy="12" r="1"/><path d="M12 6h8M12 12h8M12 18h8"/>',
    train: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9M9.5 2.5h5M18.5 6.5l1.5-1.5"/>',
    errors: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5M9.5 9.5l5 5m0-5-5 5"/>',
    more: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chev: '<path d="M6 9.5l6 6 6-6"/>',
    strike: '<circle cx="12" cy="12" r="8"/><path d="M3.5 20.5l17-17"/>',
    figure: '<path d="M4 19.5h16L4 5.5z"/><path d="M4 16h3.5v3.5"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>',
    bad: '<circle cx="12" cy="12" r="9"/><path d="M8.5 8.5l7 7m0-7-7 7"/>',
    hint: '<path d="M9 18h6M10 21h4M12 3a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.7h6c0-.7.3-1.3.8-1.7A6.5 6.5 0 0 0 12 3z"/>',
    sheet: '<circle cx="5.5" cy="7" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="18.5" cy="7" r="2"/><circle cx="5.5" cy="16" r="2"/><circle cx="12" cy="16" r="2"/><circle cx="18.5" cy="16" r="2"/>'
  };
  const icon = (n, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  const SIGN = {
    cp: '<circle cx="18" cy="18" r="15.5"/><text x="18" y="23">n!</text>',
    nt: '<rect x="3" y="3" width="30" height="30" rx="2"/><path d="M11 12.5h14M11 18h14M11 23.5h14"/>',
    alg: '<path d="M18 1.5 34.5 18 18 34.5 1.5 18z"/><text x="18" y="22.5">x</text>',
    geo: '<path d="M4 31h28L4 5z"/><path d="M4 25h6v6"/>'
  };
  const sign = (b, cls = "") =>
    `<svg class="block-sign ${cls}" data-block="${b}" viewBox="0 0 36 36" aria-hidden="true">${SIGN[b]}</svg>`;

  /* Числовая прямая. points: {x, label | [num, den, neg], in}; tick: true = просто деление;
     ranges: [a, b], null = бесконечность */
  const numline = ({ min, max, points, ranges, alt }) => {
    const W = 430, pad = 34, y = 22;
    const X = v => pad + (v - min) / (max - min) * (W - 2 * pad);
    const lab = p => {
      const x = X(p.x);
      if (!Array.isArray(p.label)) return `<text x="${x}" y="${y + 30}">${p.label}</text>`;
      const [n, d, neg] = p.label;
      return `<text x="${x}" y="${y + 26}">${n}</text><path class="numline-axis" d="M${x - 7} ${y + 32}h14"/><text x="${x}" y="${y + 49}">${d}</text>` +
        (neg ? `<path class="numline-axis" d="M${x - 19} ${y + 32}h8"/>` : "");
    };
    const tall = points.some(p => Array.isArray(p.label));
    return `<svg class="numline" viewBox="0 0 ${W} ${tall ? 78 : 60}" role="img" aria-label="${alt}">
      <path class="numline-axis" d="M6 ${y}H${W - 8}M${W - 17} ${y - 6}l10 6-10 6"/>
      ${ranges.map(([a, b]) => `<path class="numline-range" d="M${a === null ? 8 : X(a)} ${y}H${b === null ? W - 20 : X(b)}"/>`).join("")}
      ${points.map(p => p.tick ? `<path class="numline-tick" d="M${X(p.x)} ${y - 7}v14"/>${lab(p)}` : `<circle class="${p.in ? "numline-in" : "numline-out"}" cx="${X(p.x)}" cy="${y}" r="6.5"/>${lab(p)}`).join("")}
    </svg>`;
  };

  const nav = active => `
    <a class="brand" href="#">AMC Grind</a>
    <ul class="nav-list">${[["today", "Сегодня"], ["map", "Карта"], ["train", "Тренировка"], ["errors", "Ошибки"], ["more", "Ещё"]]
      .map(([k, t]) => `<li><a class="nav-link" href="#"${k === active ? ' aria-current="page"' : ""}>${icon(k)}<span>${t}</span>${k === "errors" ? '<span class="nav-count" aria-label="6 на сегодня">6</span>' : ""}</a></li>`).join("")}</ul>`;

  /* Варианты ответа: нажатие выбирает, долгое нажатие / режим «Вычеркнуть» / Shift+буква вычёркивает */
  function choices(dock, onAnswer) {
    const box = dock.querySelector(".choices");
    const list = [...box.querySelectorAll(".choice")];
    const submit = dock.querySelector("[data-submit]");
    const strike = dock.querySelector("[data-strike]");
    let picked = null, timer = null, held = false;

    const refresh = () => { if (submit) submit.disabled = !picked; };
    const out = c => {
      if (c.disabled) return;
      c.toggleAttribute("data-out");
      if (c === picked) { c.dataset.state = "idle"; c.setAttribute("aria-checked", "false"); picked = null; }
      refresh();
    };
    const pick = c => {
      if (c.disabled) return;
      if (picked) { picked.dataset.state = "idle"; picked.setAttribute("aria-checked", "false"); }
      c.removeAttribute("data-out");
      c.dataset.state = "selected"; c.setAttribute("aria-checked", "true"); picked = c;
      refresh();
    };
    const answer = () => { if (picked) { const c = picked; picked = null; refresh(); onAnswer(c, list); } };

    list.forEach(c => {
      c.addEventListener("pointerdown", () => { held = false; timer = setTimeout(() => { held = true; out(c); }, 450); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(e => c.addEventListener(e, () => clearTimeout(timer)));
      c.addEventListener("contextmenu", e => e.preventDefault());
      c.addEventListener("click", () => { if (held) { held = false; return; } strike?.getAttribute("aria-pressed") === "true" ? out(c) : pick(c); });
    });
    strike?.addEventListener("click", () => strike.setAttribute("aria-pressed", String(strike.getAttribute("aria-pressed") !== "true")));
    submit?.addEventListener("click", answer);
    document.addEventListener("keydown", e => {
      if (dock.offsetParent === null || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = ["KeyA", "KeyB", "KeyC", "KeyD", "KeyE"].indexOf(e.code);
      if (i >= 0) { e.shiftKey ? out(list[i]) : pick(list[i]); }
      if (e.key === "Enter" && picked && !e.target.closest("a, .btn")) { e.preventDefault(); answer(); }
    });
    refresh();
    return { pick, out, answer, list };
  }

  const choiceHTML = (letter, value, state = "idle", extra = "") =>
    `<button type="button" class="choice" role="radio" aria-checked="${state === "selected"}" data-state="${state}" ${extra}><span class="bubble">${letter}</span><span class="choice-value">${value}</span></button>`;

  const math = (el = document.body) => window.renderMathInElement?.(el, {
    delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false
  });

  window.AMC = { icon, sign, numline, choices, choiceHTML, math, params };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-nav]").forEach(n => { n.innerHTML = nav(n.dataset.nav); });
    document.querySelectorAll("[data-icon]").forEach(n => { n.outerHTML = icon(n.dataset.icon, n.className); });
    document.querySelectorAll("[data-sign]").forEach(n => { n.outerHTML = sign(n.dataset.sign, n.className); });
    document.querySelectorAll("[data-numline]").forEach(n => { n.outerHTML = numline(JSON.parse(n.dataset.numline)); });
    document.querySelectorAll(".figure-toggle").forEach(b => b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(open));
      b.querySelector("[data-label]").textContent = open ? "Скрыть чертёж" : "Открыть чертёж";
      b.querySelector(".muted").hidden = open;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !open;
    }));
    document.querySelectorAll("[data-dialog]").forEach(b => b.addEventListener("click", () => document.getElementById(b.dataset.dialog).showModal()));
    document.querySelectorAll("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));
    window.initMockup?.();
    math();
  });
})();
