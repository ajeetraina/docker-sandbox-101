// Landing page for the learning paths. Structure comes from paths.json; each
// entry's title, description and time come from the app's generated catalog
// (app/labs.json), so the cards never drift from the labs themselves. Personal
// progress is read from the same localStorage keys the Simspace app writes.

const APP = "app/";
const PROGRESS_KEY = "simspace:progress:";

const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
};

const icon = (d) => {
  const t = document.createElement("template");
  t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  return t.content.firstChild;
};
const ICONS = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  play: "M8 5.5v13l10-6.5z",
  slides: "M4 5h16v11H4zM12 16v4M8 20h8",
  clock: "M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  arrow: "M5 12h14M13 6l6 6-6 6",
};

function status(id) {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY + id);
    if (!raw) return "new";
    return JSON.parse(raw)?.completedAt ? "done" : "started";
  } catch {
    return "new";
  }
}

const fmtMinutes = (m) => {
  if (!m) return "";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
};

function entryLink(entry, kind, labsById) {
  const lab = labsById.get(entry);
  if (!lab) return null;
  const st = status(lab.id);
  const isLab = kind === "lab";
  const label = isLab
    ? st === "done"
      ? "Review the lab"
      : st === "started"
        ? "Resume the lab"
        : "Start the lab"
    : st === "done"
      ? "Rewatch the slides"
      : "Watch the slides";
  return el(
    "a",
    { class: `entry ${isLab ? "entry-lab" : "entry-slides"} is-${st}`, href: `${APP}#/labs/${lab.id}` },
    el("span", { class: "entry-icon" }, icon(st === "done" ? ICONS.check : isLab ? ICONS.play : ICONS.slides)),
    el(
      "span",
      { class: "entry-text" },
      el("span", { class: "entry-label" }, label),
      el(
        "span",
        { class: "entry-meta" },
        lab.estimatedMinutes ? `~${fmtMinutes(lab.estimatedMinutes)}` : "",
        st === "done" ? " · Completed" : st === "started" ? " · In progress" : "",
      ),
    ),
    el("span", { class: "entry-arrow" }, icon(ICONS.arrow)),
  );
}

function renderPath(path, labsById) {
  const levels = path.levels.filter((lv) => labsById.has(lv.lab) || labsById.has(lv.slides));
  const ids = levels.flatMap((lv) => [lv.slides, lv.lab]).filter((id) => labsById.has(id));
  const done = ids.filter((id) => status(id) === "done").length;
  const minutes = ids.reduce((s, id) => s + (labsById.get(id).estimatedMinutes || 0), 0);
  const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;

  const header = el(
    "div",
    { class: "path-head" },
    el(
      "div",
      {},
      el("p", { class: "path-kicker" }, `Learning path · ${levels.length} levels · ~${fmtMinutes(minutes)}`),
      el("h3", { class: "path-title" }, path.title),
      el("p", { class: "path-tagline" }, path.tagline),
    ),
    el(
      "div",
      { class: "path-progress", "aria-label": `${done} of ${ids.length} completed` },
      el("div", { class: "path-progress-row" }, el("span", {}, "Your progress"), el("strong", {}, `${done}/${ids.length}`)),
      el("div", { class: "bar" }, el("span", { style: `width:${pct}%` })),
    ),
  );

  const track = el(
    "ol",
    { class: "track" },
    levels.map((lv, i) => {
      const levelDone = [lv.slides, lv.lab].filter((id) => labsById.has(id)).every((id) => status(id) === "done");
      return el(
        "li",
        { class: `level${levelDone ? " is-done" : ""}` },
        el("div", { class: "level-node", "aria-hidden": "true" }, levelDone ? icon(ICONS.check) : lv.level),
        el(
          "article",
          { class: "level-card" },
          el(
            "div",
            { class: "level-top" },
            el("span", { class: "level-num" }, `Level ${i + 1}`),
            el("span", { class: `pill pill-${lv.difficulty.toLowerCase()}` }, lv.difficulty),
          ),
          el("h4", { class: "level-name" }, lv.name),
          el(
            "ul",
            { class: "outcomes" },
            (lv.outcomes || []).map((o) => el("li", {}, icon(ICONS.check), o)),
          ),
          el("div", { class: "entries" }, entryLink(lv.slides, "slides", labsById), entryLink(lv.lab, "lab", labsById)),
        ),
      );
    }),
  );

  return el("article", { class: "path" }, header, track);
}

function nextStep(paths, labsById) {
  for (const p of paths) {
    for (const lv of p.levels) {
      for (const id of [lv.lab, lv.slides]) {
        if (labsById.has(id) && status(id) === "started") return { id, verb: "Resume" };
      }
    }
  }
  for (const p of paths) {
    for (const lv of p.levels) {
      if (labsById.has(lv.lab) && status(lv.lab) !== "done") {
        return { id: lv.lab, verb: status(lv.slides) === "done" || lv === p.levels[0] ? "Start" : "Continue with" };
      }
    }
  }
  return null;
}

async function main() {
  const root = document.getElementById("paths-root");
  try {
    const [pathsRes, labsRes] = await Promise.all([fetch("paths.json"), fetch(`${APP}labs.json`)]);
    const { paths } = await pathsRes.json();
    const { labs } = await labsRes.json();
    const labsById = new Map(labs.map((l) => [l.id, l]));

    root.replaceChildren(...paths.map((p) => renderPath(p, labsById)));

    const allMin = labs.reduce((s, l) => s + (l.estimatedMinutes || 0), 0);
    const nLabs = labs.filter((l) => l.kind !== "slides").length;
    const nDecks = labs.length - nLabs;
    document.getElementById("hero-stats").replaceChildren(
      el("li", {}, el("strong", {}, paths.length), paths.length === 1 ? " learning path" : " learning paths"),
      el("li", {}, el("strong", {}, nLabs), " hands-on labs"),
      el("li", {}, el("strong", {}, nDecks), " slide decks"),
      el("li", {}, el("strong", {}, `~${Math.round(allMin / 60)} h`), " of content"),
    );

    const next = nextStep(paths, labsById);
    const cta = document.getElementById("cta-start");
    if (next) {
      const lab = labsById.get(next.id);
      const level = lab.id.match(/\d{3}/)?.[0];
      cta.href = `${APP}#/labs/${next.id}`;
      cta.firstChild.textContent = `${next.verb} ${level || lab.title} `;
    }
  } catch {
    root.replaceChildren(
      el("p", { class: "loading" }, "Couldn't load the learning paths. ", el("a", { href: APP }, "Open all labs →")),
    );
  }
}

// ---- Hero terminal: output captured from sbx v0.57 in a real sandbox ----
const SCRIPT = [
  { cmd: "sbx run claude" },
  { out: "  ✓ Created sandbox claude-docker-sandbox-101", cls: "ok" },
  { out: "  Claude Code is now running INSIDE the sandbox.", cls: "dim" },
  { cmd: "cat ~/.ssh/id_rsa" },
  { out: "cat: /home/agent/.ssh/id_rsa: No such file or directory", cls: "err" },
  { cmd: "curl https://example.org" },
  { out: "Approval required for example.org:443.", cls: "warn" },
  { cmd: "printenv | grep -i anthropic" },
  { out: "# nothing: the key never enters the box", cls: "dim" },
];

function startTerminal() {
  const term = document.getElementById("term");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const line = (step) => {
    const row = el("span", { class: `t-line ${step.cls || ""}` });
    if (step.cmd != null) row.append(el("span", { class: "t-prompt" }, "$ "));
    return row;
  };
  if (reduce) {
    term.replaceChildren(
      ...SCRIPT.map((s) => {
        const r = line(s);
        r.append(s.cmd ?? s.out);
        return r;
      }),
    );
    return;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  (async function loop() {
    for (;;) {
      term.replaceChildren();
      for (const s of SCRIPT) {
        const r = line(s);
        term.append(r);
        if (s.cmd != null) {
          const caret = el("span", { class: "t-caret" });
          r.append(caret);
          await sleep(500);
          for (const ch of s.cmd) {
            caret.before(ch);
            await sleep(45 + Math.random() * 45);
          }
          await sleep(350);
          caret.remove();
        } else {
          r.append(s.out);
          await sleep(320);
        }
      }
      const idle = el("span", { class: "t-line" }, el("span", { class: "t-prompt" }, "$ "), el("span", { class: "t-caret" }));
      term.append(idle);
      await sleep(4200);
    }
  })();
}

main();
startTerminal();
