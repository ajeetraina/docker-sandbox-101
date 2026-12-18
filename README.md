# Docker Sandboxes — Simspace Portal

A hands-on **Docker Sandboxes learning portal**, built as [Simspace](simspace/)
labs — fully simulated, in-browser, nothing to install. It ports Docker's own
[Sandboxes Learn](https://docs.docker.com/learn/) paths into interactive labs,
each paired with a workshop slide deck. Live at
**[sandbox.dockerworkshop.com](https://sandbox.dockerworkshop.com)**.

**Docker Sandboxes** are isolated microVM environments for running AI coding
agents safely. The portal organizes them into a **101 → 201 → 301** ladder:

- **[101 — Get started](simspace/labs/docker-sandbox-101/)** — the mental model,
  your first agent, kits, and sharing an environment. *(From Docker's
  [Get started with Docker Sandboxes](https://docs.docker.com/learn/content/what-is-a-sandbox/?path=get-started-with-docker-sandboxes).)*
- **[201 — Kits](simspace/labs/docker-sandbox-201/)** — author your own kits:
  tools and runtimes, reusable skills, service credentials, configurability,
  `.sbxenv.yaml`, and publishing. *(From Docker's
  [Build and customize Docker Sandbox environments](https://docs.docker.com/learn/paths/build-and-customize-docker-sandbox-environments/).)*
- **[301 — Cloud & the Agentic Platform](simspace/labs/docker-sandbox-301/)** —
  running sandboxes in the cloud and where they fit in Docker's agentic platform.

Each level ships in **two formats**:

| Format | What it is | When to use it |
|---|---|---|
| **[Simspace](simspace/)** | Fully simulated, in-browser. Every `sbx` command is scripted — no Docker, no network, nothing to install. | Concepts; learners who can't run Docker; conference kiosks |
| **[Labspace](labspace/)** | A real environment — live terminal, web IDE, real sample project. `sbx` commands are copy-only (they provision host microVMs). | Running commands for real; following along on your own machine |

> **101 ships in both formats; 201 and 301 ship as Simspace** (simulated) labs +
> slide decks, matching the live portal. Labspace (real-environment) editions of
> 201/301 are a follow-up.

---

## 📚 The curriculum

### 🟢 101 — Foundations  ·  *built, both formats*

The "Get started" path: the mental model, your first agent, kits, and sharing an
environment.

| # | Lesson | ⏱️ | Covers |
|---|---|---|---|
| 1 | What is a sandbox? | 6 min | The box / door guard / pretend key / kits mental model |
| 2 | Why AI agents need a new trust boundary | 2 min | Why a container isn't enough; prompt injection; the asymmetry |
| 3 | Run your first AI agent in a Docker Sandbox | 15 min | `install → login → secret set → run`; pushing on each wall |
| 4 | Customize your sandbox with kits | 12 min | Network allowlist; adding tools/agents via kits, no Dockerfile |
| 5 | Define and share your sandbox environment | 12 min | `.sbxenv.yaml`; reproduce with `sbx env run` |
| 6 | Integrating sandboxes into native apps *(optional)* | 12 min | Desktop app and the Sandboxes API/SDK |

→ **[simspace/](simspace/)** (simulated) · **[labspace/](labspace/)** (real)

### 🟡 201 — Kits  ·  *built, Simspace*

For people comfortable *running* sandboxes who now want to **author** them. Ports
Docker's [Build and customize Docker Sandbox
environments](https://docs.docker.com/learn/paths/build-and-customize-docker-sandbox-environments/)
path.

| # | Lesson | Covers |
|---|---|---|
| 1 | Build your first kit | Kit descriptor + the build/run/iterate loop |
| 2 | Add tools and runtimes | Putting a language, CLI, and dependencies in the box |
| 3 | Give agents reusable skills | Packaging team knowledge as agent skills |
| 4 | Connect to services safely | Authenticated services without exposing credentials |
| 5 | Make kits configurable | Parameters so one kit serves many projects |
| 6 | Publish & share | Pushing kits + `.sbxenv.yaml` so a team reproduces the box |

→ **[simspace/labs/docker-sandbox-201/](simspace/labs/docker-sandbox-201/)**

### 🔴 301 — Cloud & the Agentic Platform  ·  *built, Simspace*

For teams taking sandboxes beyond the laptop.

- **Cloud Sandboxing** — running sandboxes in the cloud, driven by the bring-up /
  teardown workflow from
  [docker-cloud-sandboxes-demo](https://github.com/ajeetraina/docker-cloud-sandboxes-demo)
- The **Docker Agentic Platform** — how sandboxes sit alongside cagent, the MCP
  Toolkit/Gateway, and Model Runner
- **Scaling & orchestration** — many sandboxes, lifecycle, and teardown

→ **[simspace/labs/docker-sandbox-301/](simspace/labs/docker-sandbox-301/)**

---

## 🚀 Run it locally

**Simspace** (needs only Docker):

```bash
cd simspace
docker compose up dev                 # live preview at http://localhost:5173
docker compose run --rm validate      # validate the lab
```

**Labspace** (needs only Docker):

```bash
cd labspace
CONTENT_PATH=$PWD docker compose up --watch    # Mac/Linux
```

Each subdirectory has its own README, deploy workflow, and `.sbxenv.yaml` authoring
sandbox.

## 📦 Deploying

> ℹ️ **Note on CI.** GitHub Actions only runs workflows found in the repo-root
> `.github/workflows/`. The deploy workflows shipped by each starter live under
> `simspace/.github/` and `labspace/.github/`, so they **won't auto-fire** while
> those stay subdirectories. Two ways forward:
>
> 1. **Split (recommended, matches the Docker-samples convention):** push
>    `simspace/` and `labspace/` as their own repos. Each then has its workflows at
>    its root and deploys to GitHub Pages / Docker Hub exactly as its README
>    describes. This layout is already structured for that split.
> 2. **Build the container image** from either subdirectory (no CI needed):
>    `cd simspace && docker build -t sandbox-101-sim .` (or the Labspace
>    `Dockerfile`), then run it anywhere.

## 🗺️ Layout

```
docker-sandbox-101/
├── README.md                            # you are here — the 101/201/301 roadmap
├── simspace/                            # simulated (Simspace) — the live portal
│   └── labs/
│       ├── docker-sandbox-101/          # 101 lab  (+ -slides deck)
│       ├── docker-sandbox-201/          # 201 lab  (+ -slides deck)
│       └── docker-sandbox-301/          # 301 lab  (+ -slides deck)
└── labspace/                            # 101, real environment (Labspace)
    ├── labspace/                        # labspace.yaml + section markdown files
    └── project/                         # the sample project mounted into the lab
```

## Credits

Course content adapted from the official Docker Sandboxes documentation. Built on
the [simspace-starter](https://github.com/dockersamples/simspace-starter) and
[labspace-starter](https://github.com/dockersamples/labspace-starter) templates.
