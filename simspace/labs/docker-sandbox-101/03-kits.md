# Customize your sandbox with kits

> ⏱️ ~12 min · Change what's in the box — from the tools the agent has to the
> agent itself — without building anything.

A bare sandbox has the agent and your project. Real work usually needs more:
a language runtime, a linter, a test runner, maybe access to one extra host.
**Kits** are how you add those — reusable bundles of tools, config, and the
network rules that go with them.

## First, open a door — on purpose

Say your project talks to an internal service the Balanced policy doesn't know
about. *You* decide to allow it:

```bash
sbx policy allow network api.internal.example.com
```

Read the output carefully. **You** added that host, not the agent. The agent
can now reach it, but it couldn't have opened that door itself — it can't even
see the allowlist. This is the door guard working as designed.

> ⚠️ Deny always beats allow. And `example.com` does **not** match
> `api.example.com` — wildcards (`*.example.com`) and the root are separate
> rules. Be explicit.

## Now, put real tools in the box

Instead of hand-installing runtimes every run, pull in a kit that ships the
tooling. `sbx/mise` adds [mise](https://mise.jdx.dev), the polyglot version
manager, so the agent can `mise use python@3.12` (or Node, Go, …) on demand:

```bash
sbx run claude --name claude-mise --kit sbx/mise
```

A kit is layered in when a sandbox is **created**, so this makes a second
sandbox (`--name claude-mise`) next to the one from the last lesson. Watch the
output: the kit's install hooks run, and the network rules the tool needs (its
download hosts) come *with* the kit, so you don't allow them one by one. The
agent gets a ready workbench and exactly the outbound access that workbench
requires.

## What a kit actually bundles

| A kit can carry | Example |
|---|---|
| **Tools** | Python, Node, the Docker CLI, a database client |
| **The agent itself** | swap Claude Code for Codex, Copilot, or OpenCode |
| **Config** | editor settings, pre-run setup scripts |
| **Network rules** | the hosts those tools legitimately need |

Because a kit is addressable (`org/name:tag`), it's shareable and versionable —
the same way an image is. Your teammate runs the same kit and gets the same box.

## The payoff

You just customized a sandbox two ways — one network rule you chose, and one kit
that brought its own — **without writing a Dockerfile.** That's the 101 ceiling
on customization; authoring your *own* kits is where 201 begins.

----

**Next:** turn the setup you've built into a file anyone can run to get the same
sandbox. →
