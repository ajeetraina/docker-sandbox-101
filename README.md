# Docker Learn — Simspace Portal

A hands-on **Docker learning portal**, built as [Simspace](simspace/) labs —
fully simulated, in-browser, nothing to install. It ports Docker's own
[Learn](https://docs.docker.com/learn/) paths into interactive labs, each paired
with a workshop slide deck. Live at
**[sandbox.dockerworkshop.com](https://sandbox.dockerworkshop.com)**. Two tracks today:

- **[Docker Containers 101](simspace/labs/docker-containers-101/)** — what a
  container and image are, run and configure containers, volumes and bind mounts,
  and multi-container apps with Compose. *(From Docker's
  [Get started with Docker containers](https://docs.docker.com/learn/paths/get-started-with-docker-containers/).)*
- **[Docker Sandboxes 101](simspace/labs/docker-sandbox-101/)** — isolated microVM
  environments for running AI coding agents safely, from Docker's
  [Get started with Docker Sandboxes](https://docs.docker.com/learn/content/what-is-a-sandbox/?path=get-started-with-docker-sandboxes)
  path and organized into a **101 → 201 → 301** ladder (below).

Each level ships in **two formats**:

| Format | What it is | When to use it |
|---|---|---|
| **[Simspace](simspace/)** | Fully simulated, in-browser. Every `sbx` command is scripted — no Docker, no network, nothing to install. | Concepts; learners who can't run Docker; conference kiosks |
| **[Labspace](labspace/)** | A real environment — live terminal, web IDE, real sample project. `sbx` commands are copy-only (they provision host microVMs). | Running commands for real; following along on your own machine |

> **This repo builds out 101 in both formats.** 201 and 301 are mapped below as a
> roadmap.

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

### 🟡 201 — Customizing & authoring  ·  *roadmap*

For people comfortable *running* sandboxes who now want to shape them.

- Authoring your own **kit** (packaging your team's tools + policy)
- Network **policy in depth** — allow/deny precedence, wildcards, `policy log`
- **Credentials & secrets** — global vs per-sandbox, `op` (1Password), rotation
- **Multi-workspace** mounts and **branch mode** (`--branch`) workflows
- Using sandboxes in **CI**

### 🔴 301 — Production & platform  ·  *roadmap*

For teams putting sandboxes into products and pipelines.

- **Building & distributing** kits (the v3 kit descriptor) and custom templates
- Team **`.sbxenv.yaml`** environments and pinning strategy
- **Security deep dive** — the four isolation layers, residual risks, the threat
  model, post-session checks (git hooks, CI config)
- The **Sandboxes API & SDK** — creating and orchestrating sandboxes from your app
- Running sandboxes in **CI/CD at scale**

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
├── README.md                     # you are here — the 101/201/301 roadmap
├── simspace/                     # 101, simulated (Simspace)
│   └── labs/docker-sandbox-101/  # labspace.yaml + simulator.yaml + 6 lessons
└── labspace/                     # 101, real environment (Labspace)
    ├── labspace/                 # labspace.yaml + 6 section markdown files
    └── project/                  # the sample project mounted into the lab
```

## Credits

Course content adapted from the official Docker Sandboxes documentation. Built on
the [simspace-starter](https://github.com/dockersamples/simspace-starter) and
[labspace-starter](https://github.com/dockersamples/labspace-starter) templates.
