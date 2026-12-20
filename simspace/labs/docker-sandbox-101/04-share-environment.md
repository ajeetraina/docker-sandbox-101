# Define and share your sandbox environment

> ⏱️ ~12 min · Turn the setup you've built into a file that anyone can run to get
> the same sandbox.

So far you've been assembling a sandbox with flags — pick an agent, add a kit,
allow a host. That works for you, right now. But "works on my machine" is exactly
the problem Docker solved for apps, and `sbxenv.yaml` solves it for sandboxes.

## The environment file

This repo already has one. Read it:

```bash
cat sbxenv.yaml
```

```yaml no-run-button
schemaVersion: "1"
name: claude-env
agent: claude
workspace: .
kits:
  - docker.io/sbx/mise:latest
ports:
  - sandbox: 8000
    host: 8000
```

Everything you did by hand in the last two lessons — choosing the agent,
mounting the project (`workspace: .`), adding the mise kit — is now
**declared**, not typed. `name:` gives the environment its own sandbox, so it
doesn't collide with the ones you already made. Checked into the repo, it's the
single source of truth for "the sandbox this project expects."

## Reproduce it with one command

```bash
sbx env run
```

That reads `sbxenv.yaml`, resolves the kit, creates the sandbox exactly as
described, and publishes port 8000 to your browser. No flags to remember, no
README step that drifts out of date. Anyone who clones the repo runs the same
command and gets a **byte-for-byte equivalent** sandbox.

## Why this is the keystone of 101

| Without `sbxenv.yaml` | With it |
|---|---|
| Setup lives in someone's shell history | Setup lives in the repo |
| "Which kit did you use again?" | `kits:` lists it |
| Onboarding is a wiki page | Onboarding is `sbx env run` |
| Kits re-resolve differently over time | Pin a tag for a fixed target |

It's the same leap as going from "run these ten commands" to a `compose.yaml`.
The environment becomes a reviewable, versioned artifact that travels with the
code.

> 💡 Pin your kits to a released tag (e.g. `sbx/mise:2026.12.9-1`) when a project
> needs a fixed target. `:latest` re-resolves every run — great for staying
> current, risky for reproducibility.

----

**That's the core of Docker Sandboxes 101** — box, guard, pretend key, kits, and
a file that captures the whole thing. One optional lesson remains: driving the
agent from a desktop app instead of the CLI. →
