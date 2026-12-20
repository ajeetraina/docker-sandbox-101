<!--
layout: title
-->

# Docker Sandboxes 201

Kits — author what's inside the box.

Note: In 101 you ran an agent in a box and dropped a kit in. 201 is the other side of that: you build the kits. By the end you'll have authored one, configured it, and published it.

---

# What you'll leave with

- **Workload vs mixin** — and how kits compose
- Putting a **runtime** in the box, at the right **phase**
- Packaging team know-how as **agent skills**
- Calling a service with a **proxy-managed credential** — token never enters the box
- **Kit arguments** + **`sbxenv.yaml`** — one kit, many projects, one shareable file
- **Publishing**: build, validate, sign

Note: Six ideas. Everything is a capability the descriptor declares and the runtime wires in.

---

<!--
layout: section
-->

# 1 · What a kit is

Note: Start with the shape, because every later idea is "another capability in the same file".

---

# A kit is an OCI image + a descriptor

The image carries files. The **descriptor** declares typed *capabilities* —
network rules, credentials, skills, setup hooks. Two kinds:

- **workload** — rootfs + launch command. **One** per sandbox.
- **mixin** — overlays onto a workload. **Zero or more**, and they compose.

```mermaid
flowchart LR
  W["🧱 workload<br/>sbx/shell"] --> C{{"sbx run"}}
  M1["➕ mixin ./req-echo"] --> C
  M2["➕ mixin claude"] --> C
  C --> BOX["📦 Sandbox · microVM"]
```

Note: Exactly one workload, any number of mixins. Composition is the whole model — you're never hand-building one monolithic image.

---

# The descriptor *is* the build input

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
      content: "req-echo <path> echoes an HTTP request"
```

> `docker buildx build -f req-echo.yaml …` — the descriptor is the "Dockerfile".
> Validation is **strict**: an unknown field fails the build.

Note: Fail-closed matters. Misspell `allow` as `alow` and you get a line-numbered error, not a silently-ignored rule.

---

<!--
layout: section
-->

# 2 · Tools, runtimes & the three phases

Note: A kit can act at three distinct moments. Getting the phase right is a security property, not a detail.

---

# One kit, three phases

```mermaid
flowchart LR
  A["🏗️ Image build<br/>install the toolchain"] --> B["🧰 Sandbox creation<br/>install hooks run once<br/>lifecycle files written"]
  B --> C["🤖 Runtime<br/>agent runs<br/>install network closed"]
```

The Go kit opens `proxy.golang.org` **only during install**, runs `go mod
download` once, then **closes that network** before the agent starts.

> `provides: ["go@1.27.1"]` + a build-time `go version` check = no wrong pins, no
> two kits fighting over the Go version.

Note: Install-time network is wide; runtime network is narrow. The split is why an agent can't phone home through the package mirror you only needed at setup.

---

<!--
layout: section
-->

# 3 · Skills & credentials

Note: Two ways to make an agent more capable without making it less contained.

---

# Skills vs context

| | `agent-skill@1` | `agent-context@1` |
|---|---|---|
| What | a *procedure*, on demand | *facts*, always loaded |
| Example | "how to write a changelog entry" | "ticket IDs look like ACME-123" |

The build **refuses to ship a declared skill with no `SKILL.md`** — a kit can't
advertise what it doesn't carry.

Note: Skill for a task the agent should follow step by step; context for always-true facts. Both travel with the box.

---

# Credentials: used, never read

```mermaid
flowchart LR
  KC["🔑 host keychain<br/>real token"] -. "swapped in at the proxy" .-> PROXY
  AGENT["🤖 agent<br/>sees 'proxy-managed'"] -->|"Bearer proxy-managed"| PROXY["🚪 proxy"]
  PROXY -->|"GET → 200"| API["🌐 api/v1/**"]
  PROXY -.->|"POST → 403"| API
```

`network-policy@2` (egress: hosts + methods + paths) **and** `credential@1`
(which secret, injected where). The box sees a placeholder; the proxy injects the
real value on matching requests.

Note: GET returns 200 because the proxy added the key; POST returns 403 because the policy scopes methods. Egress and auth, both narrow.

---

<!--
layout: section
-->

# 4 · Configure & share

Note: A kit nobody can reuse is just a private image. Arguments and sbxenv make it a product.

---

# Arguments — one kit, many projects

```yaml no-run-button
args:
  team: { required: true, pattern: "^[a-z][a-z0-9-]*$" }
  environment: { default: staging, enum: [staging, production], env: ACME_ENV }

# ...used as:
allow: [ "api.${{ kit.args.environment }}.acme.example.com:443" ]
```

Validated **before** the sandbox is created. `${{ kit.args.* }}` is distinct from
shell `$VAR`. Secrets never go through args.

Note: A required arg with a bad value fails at create time with the exact fix, so nothing broken reaches runtime.

---

# `sbxenv.yaml` — the compose.yaml for a sandbox

```yaml no-run-button
schemaVersion: "1"
name: acme-dev
agent: shell          # must match the workload kit
kits:
  - sbx/shell:1.1.0
  - source: ./acme-api
    args:
      team: payments
      environment: staging
workspace: .
```

```bash no-run-button
sbx env run      # anyone who clones the repo gets the identical box
```

> Agent, kits, **and the args each kit needs** — declared once, not typed every
> time. Same leap as ten commands → one `compose.yaml`.

Note: This is the artifact a team actually shares. Pin kit tags for reproducibility; `:latest` re-resolves each run.

---

# Publish — a kit is just an image

```bash no-run-button
docker login
docker buildx build -f ./acme-api/acme-api.yaml \
  --platform linux/amd64,linux/arm64 -t <you>/acme-api:1.0.0 --push ./acme-api
kit-tck validate <you>/acme-api:1.0.0      # conformance-check the published artifact
sbx kit sign <you>/acme-api:1.0.0          # consumers can require signatures
```

> Bare versions (`1.0.0`), keep `version:` in sync, never move an exact tag. In
> CI: build + validate on PRs, push on tags.

Note: Nothing exotic — buildx, a registry, tags. kit-tck and signing are the only kit-specific additions.

---

<!--
layout: section
-->

# 5 · Build one — live

Note: The exact scripted flow from lesson 1, on the same simulator. Build the kit, then run a box with it.

---

# Author → build → run

Everything here is **simulated**. Click **Run** in order:

```bash terminal-id=demo
docker buildx build -f req-echo/req-echo.yaml -t req-echo:dev req-echo/
```

```bash terminal-id=demo
sbx run sbx/shell:1.1.0 --name req-echo-test --kit ./req-echo
```

::terminal{id=demo height=320}

Note: Build validates the descriptor; run composes it onto sbx/shell. The tool works and httpbin.org is reachable — but any other host is still dropped. The kit carried the tool AND its policy.

---

<!--
layout: title
-->

# Now go do the lab →

workload · mixin · phases · skills · credentials · args · publish

Note: Head to the "Docker Sandboxes 201 — Kits" lab and author all six, end to end. Everything's simulated, nothing to install. Then 301 takes it to the cloud.
