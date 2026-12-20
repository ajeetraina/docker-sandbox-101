# Define and share your environment

So far you've assembled a sandbox with flags — pick an agent, add a kit, allow a
host. That works for you, right now. But "works on my machine" is exactly the
problem Docker solved for apps, and `sbxenv.yaml` solves it for sandboxes.

## The environment file

This project already has one. Read it for real:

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
mounting the project (`workspace: .`), adding the mise kit — is now **declared**,
not typed. `name:` gives the environment its own sandbox. Checked into the repo, it's the
single source of truth for "the sandbox this project expects."

> ✏️ Open `sbxenv.yaml` in the editor and change the kit tag, or add a second
> port. This is a real file in a real workspace — edit away.

## Reproduce it with one command

On your own machine, from the repo root:

```bash no-run-button
sbx env run
```

That reads `sbxenv.yaml`, resolves the kit, creates the sandbox exactly as
described, and publishes port 8000 to your browser. No flags to remember, no
README step that drifts. Anyone who clones the repo runs the same command and gets
a **byte-for-byte equivalent** sandbox.

## Why this is the keystone of 101

| Without `sbxenv.yaml` | With it |
|---|---|
| Setup lives in someone's shell history | Setup lives in the repo |
| "Which kit did you use again?" | `kits:` lists it |
| Onboarding is a wiki page | Onboarding is `sbx env run` |

It's the same leap as going from "run these ten commands" to a `compose.yaml`: the
environment becomes a reviewable, versioned artifact that travels with the code.

> 💡 Pin kits to a released tag (e.g. `sbx/mise:2026.12.9-1`) when a project needs a
> fixed target. `:latest` re-resolves every run — great for staying current, risky
> for reproducibility.

----

Last stop: driving sandboxes from apps, and where to go after 101. →
