<!--
layout: title
-->

# Docker Sandboxes 301

Cloud & the Agentic Platform — the box, off the laptop.

Note: 101 was the mental model, 201 was authoring kits. 301 takes the same box into the cloud and shows where it sits in Docker's wider agentic platform. We follow the open docker-cloud-sandboxes-demo repo throughout.

---

# What you'll leave with

- **Cloud Sandboxes** — same isolation model, Docker-managed compute
- The **bring-up / teardown** loop (`launch.sh` ↔ `teardown.sh`)
- **Policy at the edge** — deny beats allow; steering vs enforcement
- Tools over **MCP** and the **MCP Gateway**
- One file to **reproduce** it all — kit + `sbxenv.yaml`
- Where it fits: the **Docker Agentic Platform** (Docker Agent · Model Runner · MCP)

Note: Six ideas, ending at the platform view. The through-line: nothing about the security model changes when you go to the cloud.

---

<!--
layout: section
-->

# 1 · Laptop → cloud

Note: Why leave the laptop at all? Long-horizon work, parallelism, and not babysitting a lid you might close.

---

# Same box, bigger machine

```mermaid
flowchart LR
  CLI["🖥️ sbx --cloud …"] --> PROXY["☁️ connect.docker.com<br/>proxy + policy"]
  PROXY --> VM["📦 cloud microVM<br/>agent + private Docker daemon"]
  VM --> PROXY
  PROXY --> NET["🌐 allowed hosts"]
```

- Own kernel, private daemon, secrets proxy, network policy — **identical** local
  or cloud.
- Separate state: no host mounts; clone the repo *in*. Sizes `micro`→`xl`. TTL +
  pay-per-second. `sbx move --to cloud` either direction.

Note: The headline: how much you trust the agent shouldn't depend on where it runs. The cloud just adds always-on compute and scale.

---

<!--
layout: section
-->

# 2 · Bring up & tear down

Note: launch.sh is a thin wrapper around two commands and one ordering rule.

---

# launch.sh ↔ teardown.sh

```bash no-run-button
# 1. secret FIRST — only reaches boxes created after it
echo "$OPENAI_API_KEY" | sbx --cloud secret set openai

# 2. create, detached, sized, with a TTL
sbx --cloud run -d --name codex-demo --cpus 1 --memory 2g --ttl 4h codex

sbx --cloud attach codex-demo      # drop in anytime
sbx --cloud rm --force codex-demo  # teardown.sh is just this
```

> **Golden rule:** store secrets *before* create, and **always tear down** — a
> running box bills.

Note: launch.sh and teardown.sh are mirror images. The only gotcha is secret-before-create; the proxy wires the credential in at creation time.

---

<!--
layout: section
-->

# 3 · Policy at the edge

Note: The most important idea in 301: a suggestion is not a control.

---

# Steering suggests; policy enforces

```mermaid
flowchart LR
  AGENT["🤖 agent (may drift)"] --> EDGE{"🚪 deny beats allow"}
  EDGE -->|"allow dhi.io"| OK["✅ DHI"]
  EDGE -.->|"deny cgr.dev, wolfi.dev"| NO["⛔ blocked"]
```

```bash no-run-button
sbx --cloud policy init balanced --sandbox codex-dhi-demo
sbx --cloud policy deny  network 'cgr.dev,*.cgr.dev,wolfi.dev' --sandbox codex-dhi-demo
```

> An `AGENTS.md` *steers* the agent toward DHI. The **deny** rule means that even
> if it ignores the steering, the pull dies at the sandbox edge.

Note: Deny always wins over allow. example.com ≠ api.example.com, so use wildcards deliberately. Steering is for good behavior; the network rule is the wall.

---

<!--
layout: section
-->

# 4 · Tools over MCP

Note: Agents get useful when they can call tools. MCP is the standard; the gateway keeps it safe.

---

# The MCP Gateway

```mermaid
flowchart LR
  A["🤖 agent"] --> G["🔌 MCP Gateway<br/>isolate · inject creds · route"]
  G --> T1["🛠️ DHI"]
  G --> T2["🛠️ GitHub"]
  G --> T3["🛠️ 300+ (Catalog)"]
```

```bash no-run-button
sbx --cloud exec codex-dhi-demo codex mcp add dhi --url https://dhi.io/mcp
```

> Each MCP server runs as an isolated container; the gateway injects credentials
> the agent never sees. In 201 the DHI *kit* did this as a startup hook.

Note: Imperative here (exec), declarative in the kit. Same outcome — the tool is wired in and the agent reaches it through the gateway, never directly.

---

<!--
layout: section
-->

# 5 · Reproduce it — one file

Note: Everything in lessons 2–4 collapses into a kit plus an env file.

---

# Kit + `sbxenv.yaml` = no drift

```yaml no-run-button
# sbxenv.yaml
agent: codex
kits:
  - source: sbx/codex:latest
  - source: .            # the DHI mixin: allow + deny + MCP hook
secrets:
  openai: { command: printf '%s' "$OPENAI_API_KEY" }
```

```bash no-run-button
sbx env run dhi-mixin   # agent + policy + deny + MCP, from one file
```

> The imperative `launch.sh` and this declarative file are two routes to the same
> box. The env file is what you hand a team — it's 201's kit model, run locally
> (`workspace:` mounts the project; drop it to target `--cloud`).

Note: This closes the loop with 201. Scripts for a demo; kit + env file for a team.

---

<!--
layout: section
-->

# 6 · The Agentic Platform

Note: Sandboxes are the runtime layer. Here's the rest of the stack.

---

# Sandboxes are the runtime layer

```mermaid
flowchart TB
  AGENTS["🤖 Agents — Docker Agent"] --> MODELS["🧠 Models — Model Runner"]
  AGENTS --> MCPL["🔌 Tools — MCP Gateway + Catalog"]
  AGENTS --> SBXL["📦 Runtime — Docker Sandboxes"]
```

- **Docker Agent** (formerly cagent) — an agent as one YAML file (model + tools + delegation), shipped
  over OCI.
- **Model Runner** — serve models behind an OpenAI-compatible API.
- A sandbox has its own Docker daemon, so it can run the whole platform itself.

> Scale: run many in parallel; **always `sbx --cloud rm` what you started** (`prune` is local-only for now).

Note: The platform composes with the familiar Docker workflow. The discipline that never changes: bring-up and teardown are a pair.

---

<!--
layout: section
-->

# Run it — live

Note: The exact scripted bring-up from lesson 2, on the same simulator.

---

# Secret → create

Everything here is **simulated**. Click **Run** in order:

```bash terminal-id=demo
sbx secret set openai --cloud
```

```bash terminal-id=demo
sbx run -d --name codex-demo --cpus 1 --memory 2g --ttl 4h codex --cloud
```

::terminal{id=demo height=320}

Note: Secret first, then create — try create first and the simulator stops you with the fix. This is the launch.sh core, live.

---

<!--
layout: title
-->

# That's the ladder →

101 model · 201 kits · 301 cloud + platform

Note: Head to the "Docker Sandboxes 301" lab and run the whole bring-up/teardown loop yourself. Everything's simulated — then take it to connect.docker.com for real.
