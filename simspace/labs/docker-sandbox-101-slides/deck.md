<!--
layout: title
-->

# Docker Sandboxes 101

Run AI coding agents safely — in a box you control.

Note: Welcome. By the end of this short deck you'll have one clear picture in your head — a box you put around an agent, a guard on its door, a pretend key it never gets to hold, and kits that decide what's inside. Then you'll go do the lab and run it for real.

---

# What you'll leave with

- The **mental model**: box · door guard · pretend key · kits
- *Why* an agent needs a boundary a container doesn't give
- The `sbx` CLI end to end: `install → login → secret set → run`
- Customizing a box with a **kit** — no Dockerfile
- Capturing the whole thing in **`sbxenv.yaml`**

Note: Five things. The model, the why, the commands, kits, and the environment file. Everything else is detail.

---

<!--
layout: section
-->

# 1 · The problem

Note: Sandboxes only make sense once you feel the pain, so let's start there.

---

# An agent is useful because it *acts*

It reads your files, runs commands, installs packages, calls APIs.

**Freedom is the feature.** That's the whole point of handing it the keyboard.

Note: Agents earn their keep by acting. Nobody wants an agent that just suggests — we want it to do the work.

---

# ...which is the same reason it's risky

Loose on your laptop, that same agent can reach:

- your `~/.ssh` keys and cloud credentials
- the `.env` tokens sitting next to your code
- the Docker socket
- the open internet — to send any of it anywhere

And a **prompt injection** — a poisoned README, a "helpful" issue comment — can turn that reach into instructions it follows.

Note: Same capability, very different outcome depending on what it can touch. No code review catches prompt injection, because there's no code to review until the moment it runs.

---

<!--
layout: section
-->

# 2 · Why not just a container?

Note: Fair question — you already know how to isolate a workload.

---

# Running your code vs. running a model's decisions

When you `docker run` your app, you're executing code **you** wrote and reviewed. The container keeps *your bugs* off the host.

An agent flips that: you don't know its next command before it issues it. The sandbox has to contain an **autonomous actor** — one that might be working against you.

| The boundary must stop... | Container alone | Docker Sandbox |
|---|---|---|
| **Blast radius** | shares host kernel | separate kernel per microVM |
| **Exfiltration** | network wide open | proxy allowlist you control |
| **Credential theft** | keys mounted as env vars | keys injected at the proxy |

Note: A container protects the host from your workload's bugs. A sandbox protects you from an actor that decides its own next move.

---

# The asymmetry that makes it safe

The design is deliberately lopsided:

> **The agent operates under constraints. You keep the controls.**

- It can **use** your accounts — but can't **read** your keys.
- It can **reach** allowed hosts — but can't **change** the allowlist.
- It can do **anything inside** the box — but can't **see outside** it.

Give it enough room to be useful, and not one inch more.

Note: That asymmetry is the whole point. Remember it — every command in the lab is an instance of it.

---

<!--
layout: section
-->

# 3 · Hello, sandboxes — one picture

Note: Here's the mental model. Four ideas, one box.

---

# Four ideas, one box

:::fragment
**1 · The box** — an isolated microVM. Its own kernel, its own Docker daemon, its own network. Only your project goes in; your SSH keys, cookies, other repos stay out.
:::

:::fragment
**2 · The door guard** — a network proxy. Every outbound request is checked against an allowlist only *you* can edit.
:::

:::fragment
**3 · The pretend key** — credential injection. Real keys stay in your OS keychain; the guard swaps them in on the way out. The agent uses your account without ever holding the key.
:::

:::fragment
**4 · Kits** — what's *in* the box. A reusable bundle: an agent, its tools, and the network rules that go with them.
:::

Note: Box, guard, pretend key, kits. Everything you do in the lab is one of these four.

---

# The same four, as one picture

```mermaid
flowchart LR
  subgraph HOST["🖥️ Host"]
    PROJ["📁 Project dir"]
    KEY["🔑 OS keychain"]
    OUT["🙈 ~/.ssh · secrets<br/>stay outside"]
  end

  subgraph BOX["📦 Sandbox · microVM"]
    AGENT["🤖 Agent"]
    KIT["🧰 Kit"]
  end

  GUARD["🚪 Proxy<br/>allowlist you control"]
  NET["🌐 Allowed hosts"]

  PROJ -->|"only this is shared"| AGENT
  KIT --> AGENT
  AGENT -->|"outbound"| GUARD
  KEY -. "injected at the door" .-> GUARD
  GUARD --> NET
```

Note: Same mental model, one diagram. The key sits on the host and is only ever injected at the proxy — it never crosses into the box. The secrets node has no arrow in because nothing connects it to the box: that's the point.

---

# Why a microVM, not a container?

A container shares the host kernel — fine for code you trust.

For an agent, the **hypervisor boundary** — a separate kernel per sandbox — is the actual security control.

> The agent even has `sudo` *inside* the box, by design. The wall is the box, not a lock on some door inside it.

Note: This surprises people. We don't try to lock the agent down inside the VM — we make the VM itself the wall.

---

<!--
layout: section
-->

# 4 · Run your first agent

Note: Four commands. That's the whole getting-started flow.

---

# Install → login → secret → run

```bash no-run-button
# 1. Install the CLI (Docker Desktop NOT required)
brew install docker/tap/sbx

# 2. Log in, and pick a network policy — "Balanced" is the recommended start
sbx login

# 3. Store the agent's key in your OS keychain, OUTSIDE any box
sbx secret set anthropic

# 4. From your project, create the box and drop into the agent
sbx run claude

# 5. See it running
sbx ls
```

Note: Balanced is deny-by-default plus the common dev sites, so npm and PyPI still work. The `-g` makes the secret global to every sandbox. `sbx run` mounts only the current directory — from the agent's view, your project is the entire world.

---

# Run it — live

Everything here is **simulated** — no real Docker, no network, no key leaves anywhere. Click **Run** down the sequence:

```bash terminal-id=demo
brew install docker/tap/sbx
```

```bash terminal-id=demo
sbx login
```

```bash terminal-id=demo
sbx secret set anthropic
```

```bash terminal-id=demo
sbx run claude
```

::terminal{id=demo height=320}

Note: This is the exact scripted flow from the lab, wired to the same simulator — so what you show here is what they'll run. Point out that the key never enters the box even as the agent uses it.

---

# Push on the walls

All simulated here — but these are real behaviors:

- The agent **can't read `~/.ssh`** — it isn't mounted.
- An outbound call to a host that isn't allowed is **dropped by the proxy**.
- The agent **never sees your `anthropic` key**, even while using it.

**You've got an agent in a box.**

Note: Encourage learners to actually try these in the lab. Feeling the walls hold is what makes the model stick.

---

<!--
layout: section
-->

# 5 · Customize with kits

Note: A bare box has the agent and your project. Real work needs more.

---

# Open a door, then put tools in the box

```bash no-run-button
# You decide to allow one internal host — the agent couldn't open this itself
sbx policy allow network api.internal.example.com

# Pull in a kit (mise: Python, Node, Go on demand) in a NEW sandbox — kits apply at create
sbx run claude --name claude-mise --kit sbx/mise
```

A kit can carry **tools** (Python, Node, the Docker CLI), **the agent itself** (swap in Codex, Copilot, OpenCode), **config**, and **the network rules** those tools need — all addressable as `org/name:tag`, shareable and versionable like an image.

> ⚠️ Deny beats allow, and `example.com` ≠ `api.example.com`. Be explicit.

You just customized a box two ways — **without writing a Dockerfile.**

Note: Authoring your *own* kits is where 201 begins. Here, the ceiling is consuming them.

---

<!--
layout: section
-->

# 6 · Share the environment

Note: "Works on my machine" is the problem Docker solved for apps. `sbxenv.yaml` solves it for sandboxes.

---

# Declare it once, reproduce it anywhere

```yaml no-run-button
# sbxenv.yaml — checked into the repo
schemaVersion: "1"
name: claude-env
agent: claude
workspace: .          # mount this project
kits:
  - docker.io/sbx/mise:latest
ports:
  - sandbox: 8000
    host: 8000
```

```bash no-run-button
sbx env run      # reads the file, builds the exact box, publishes port 8000
```

Everything you did by hand — agent, kit, ports — is now **declared, not typed**. Anyone who clones the repo runs one command and gets a byte-for-byte equivalent box.

> It's the same leap as going from "run these ten commands" to a `compose.yaml`.

Note: Pin kits to a released tag for a fixed target; `:latest` re-resolves every run — great for staying current, risky for reproducibility.

---

# Beyond the CLI — and beyond 101

The same boundary is available **from the desktop app** (`docker sandbox`) and **from your own code** — create, drive, and tear down a box programmatically to run user- or agent-generated code safely.

- **201** → authoring your own kits, network policy in depth, credentials & secrets
- **301** → the Sandboxes API & SDK, production, CI/CD at scale

Note: Native apps is the optional lesson 6. It's the seam between 101 and the rest of the ladder.

---

<!--
layout: title
-->

# Now go do the lab →

box · door guard · pretend key · kits — run it for real.

Note: That's the talk. Head to the "Docker Sandboxes 101" lab and run the exact flow yourself. Everything's simulated, so there's nothing to install.
