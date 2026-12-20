# Declarative, reproducible environments

> ⏱️ ~10 min · Everything you did by hand in lessons 2–4, in one file a teammate
> can run.

Lessons 2–4 brought up a sandbox, set a policy, denied registries, and wired in
an MCP server — all imperatively, one command at a time. That's `launch.sh`.
It works, but it's a script to maintain and it drifts.

The declarative version pairs a **201-style kit** (the DHI mixin — it already
carries the `dhi.io` allow, the competitor deny, and the MCP startup hook) with
an **`sbxenv.yaml`** that names the workload, composes the mixin, and provisions
the secret. This is exactly how 201 ends — a kit plus an env file.

> **Local, not cloud — today.** This file mounts the project (`workspace: .`), so
> `sbx env` runs it as a **local** sandbox. `sbx env … --cloud` refuses a file
> with `workspace:` (*"a cloud sandbox cannot mount a host directory"*); for the
> cloud, drop `workspace:` and clone the project inside the box from a kit. The
> kit — the allow, the deny, the MCP hook — is identical either way.

```bash
cat dhi-mixin/sbxenv.yaml
```

```mermaid no-run-button
flowchart LR
  ENV["📄 sbxenv.yaml"] --> RUN{{"sbx env run"}}
  KIT["🧰 DHI mixin kit<br/>allow + deny + MCP hook"] --> RUN
  SEC["🔑 openai secret"] --> RUN
  RUN --> BOX["📦 sandbox<br/>identical, every time"]
```

Everything is **simulated** — click **Run**.

## 1. Preview the plan

`plan` shows what *would* happen, changing nothing. The file lives in
`dhi-mixin/`, so pass that directory:

```bash
sbx env plan dhi-mixin
```

## 2. Reproduce the whole setup from one file

The secret is read from your shell, so export the key first
(`export OPENAI_API_KEY=…`). Then:

```bash
sbx env run dhi-mixin
```

One command provisions the secret, composes Codex + the DHI mixin, and creates
the box — the agent credential, the `dhi.io` allow, the competitor deny, and the
MCP server, all from the file. No launch.sh, no drift.

> The imperative scripts (`launch.sh`) and the declarative kit + `sbxenv.yaml` are
> two routes to the same box. Scripts are great for a quick demo; the kit + env
> file is what you hand a team. `sbx env rm dhi-mixin` tears it back down.

----

**Reproducible, shareable, versionable.** Last stop: where this all sits — the
Docker agentic platform — and running at scale. →
