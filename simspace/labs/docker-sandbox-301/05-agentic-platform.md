# The Docker Agentic Platform & scale

> ⏱️ ~8 min · Where sandboxes fit in the bigger picture — and how to run many at
> once, then clean up.

Cloud Sandboxes are the **runtime** layer of Docker's agentic platform: the
isolated place where agentic work actually executes. Around them, Docker provides
the rest of the stack, all through the familiar Docker workflow:

```mermaid no-run-button
flowchart TB
  subgraph PLATFORM["Docker Agentic Platform"]
    AGENTS["🤖 Agents — cagent / Docker Agent<br/>(goal → plan → act)"]
    MODELS["🧠 Models — Docker Model Runner<br/>(OpenAI-compatible inference)"]
    MCP["🔌 Tools — MCP Gateway + Catalog<br/>(300+ servers)"]
    SBX["📦 Runtime — Docker Sandboxes<br/>(isolated microVMs, local or cloud)"]
  end
  AGENTS --> MODELS
  AGENTS --> MCP
  AGENTS --> SBX
```

- **cagent** — Docker's open-source agent runtime. An agent is **one YAML file**:
  model + instructions + tools (via MCP) + delegation, distributable over OCI
  registries. Everything is **simulated** — try it:

```bash
cagent run github-todo.yaml
```

- **Docker Model Runner** — run and serve models (from Docker Hub, OCI, or Hugging
  Face) behind an OpenAI-compatible API. This is the "models" layer agents reason
  with:

```bash
docker model run ai/smollm2 "Hi"
```

- **MCP Gateway + Catalog** — the tools layer you met in lesson 4.

Because a sandbox has its *own* Docker daemon, an agent inside one can run Model
Runner and the MCP Gateway itself — the whole platform composes.

## Running at scale (and the golden rule)

Cloud compute means you can run **many** agents in parallel — a fleet reviewing
PRs, or the demo repo's Go SDK spinning up N sandboxes at once and racing them.
The one discipline that keeps the bill sane: **tear everything down.** A running
box bills; paused snapshots expire after 7 days anyway.

```bash
sbx prune --cloud
```

That's the mirror of every `launch.sh` — `teardown.sh`, applied to the whole
fleet. Bring-up and teardown are a pair; never do one without the other.

----

**That's 301 — and the ladder.** You went from the mental model (101) to
authoring kits (201) to running them in the cloud inside Docker's agentic
platform (301). Same box, all the way up. 🎉
