# Build your first kit

> ⏱️ ~20 min · In 101 you *consumed* a kit. Here you *author* one — the smallest
> useful kit, built and run.

A **kit** is how you change what's inside a sandbox without hand-building an
image. It's an ordinary OCI image carrying files, plus a **descriptor** that
declares typed *capabilities* — network rules, credentials, agent skills,
setup hooks. There are two kinds:

- a **workload** — a complete root filesystem + launch command. Exactly **one**
  per sandbox (e.g. `sbx/shell`, or an agent like `claude`).
- a **mixin** — overlays files and permissions onto a workload. **Zero or more**,
  and they compose.

```mermaid no-run-button
flowchart LR
  subgraph SRC["Kit sources (OCI images)"]
    W["🧱 workload<br/>sbx/shell:1.1.0<br/>(rootfs + launch)"]
    M1["➕ mixin<br/>./req-echo<br/>(tool + net rule)"]
    M2["➕ mixin<br/>claude-mixin<br/>(the agent)"]
  end

  COMPOSE{{"sbx run — compose"}}
  BOX["📦 Sandbox · microVM<br/>one workload + its mixins, merged"]

  W --> COMPOSE
  M1 --> COMPOSE
  M2 --> COMPOSE
  COMPOSE --> BOX
```

Everything in this terminal is **simulated** — no real Docker or network. Click
**Run** on each block.

## The kit you'll build: `req-echo`

A mixin that adds one tiny tool (`req-echo`, which echoes an HTTP request back so
you can see what a client sent) **and** the one network host it needs. The
descriptor is already in your workspace at `req-echo/req-echo.yaml`:

```yaml no-run-button
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin
displayName: req-echo
capabilities:
  - type: com.docker.sandbox/network-policy@1
    config:
      runtime:
        allow: [httpbin.org]
  - type: com.docker.sandbox/agent-context@1
    config:
      content: "req-echo <path> echoes an HTTP request via httpbin.org"
```

The first line is a magic comment: the descriptor **is** the build input, the way
a `Dockerfile` is. Validation is **strict** — an unknown field fails the build.

## 1. Validate the kit with `docker buildx`

Building the descriptor validates it and produces the kit image:

```bash
docker buildx build -f req-echo/req-echo.yaml -t req-echo:dev req-echo/
```

> Try breaking it: rename `allow:` to `alow:` and rebuild — the frontend rejects
> the unknown field with the exact line number. Fail-closed, by design.

## 2. Run a sandbox with your kit

Compose it onto the `sbx/shell` workload:

```bash
sbx run sbx/shell:1.1.0 --name req-echo-test --kit ./req-echo
```

`sbx run` drops you into a shell inside the sandbox. Try the tool the kit added,
then a host the kit did **not** allow:

```bash
req-echo 'orders?status=open'
```

```bash
curl -sS https://postman-echo.com/get
```

The tool **works** and the one host it allowed (`httpbin.org`) is reachable —
but `postman-echo.com` stops at the proxy with **`Approval required`**, waiting
for *your* say-so. The kit carried
the tool **and** the policy that tool needs, together.

----

**You authored a kit.** Next: put a whole language runtime in the box — and meet
the three phases where a kit can act. →
