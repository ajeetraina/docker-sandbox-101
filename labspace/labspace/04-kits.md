# Customize your sandbox with kits

A bare sandbox has the agent and your project. Real work needs more — a runtime, a
linter, a test runner, maybe one extra host. **Kits** add those: reusable bundles
of tools, config, and the network rules that go with them. Run the `sbx` commands
on your own machine.

## First, open a door — on purpose

Say your project talks to an internal service the Balanced policy doesn't know.
*You* allow it:

```bash no-run-button
sbx policy allow network api.internal.example.com
```

**You** added that host — not the agent. The agent can now reach it but couldn't
have opened the door itself; it can't even see the allowlist.

> ⚠️ Deny always beats allow. And `example.com` does **not** match
> `api.example.com` — wildcards (`*.example.com`) and the root are separate rules.
> Be explicit. Review what's allowed with `sbx policy ls` and what actually
> happened with `sbx policy log`.

## Put real tools in the box with a kit

Instead of hand-installing Python every run, pull a kit that ships it:

```bash no-run-button
sbx run claude --kit dockersamples/python-dev:latest
```

The kit layers in a pinned Python, pip, pytest, ruff — **and** the network rules
those tools need (pypi.org, files.pythonhosted.org) come *with* the kit, so you
don't allow them one by one.

## What a kit bundles

| A kit can carry | Example |
|---|---|
| **Tools** | Python, Node, the Docker CLI, a database client |
| **The agent itself** | swap Claude Code for Codex, Copilot, or Gemini |
| **Config** | editor settings, pre-run setup scripts |
| **Network rules** | the hosts those tools legitimately need |

Because a kit is addressable (`org/name:tag`), it's shareable and versionable, the
same way an image is. Your teammate runs the same kit and gets the same box.

## The payoff

You customized a sandbox two ways — one network rule you chose, one kit that
brought its own — **without writing a Dockerfile.** That's the 101 ceiling on
customization; authoring your *own* kits is where 201 begins.

----

Next: capture all of this in a file anyone can run. →
