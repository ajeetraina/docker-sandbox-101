# Run your first AI agent

Time to run a real agent in a real box. The `sbx` commands below are **copy-only**
(no Run button) — run them in a terminal **on your own machine**, where `sbx` can
create microVMs. The exploration commands at the end run right here in the lab.

## 1. Install the sbx CLI

On macOS (Docker Desktop is **not** required — `sbx` runs its own microVMs):

```bash no-run-button
brew install docker/tap/sbx
```

On Windows: `winget install -h Docker.sbx`. On Linux (Ubuntu 22.04+) you need KVM —
see the [docs](https://docs.docker.com/ai/sandboxes/).

## 2. Log in and pick a network policy

```bash no-run-button
sbx login
```

You'll choose a default policy. **Balanced** (deny-by-default plus common dev
sites) is the recommended start: the door guard is on, but npm and PyPI still
work.

## 3. Store your agent's credentials

Your key goes in the OS keychain, *outside* any sandbox. Service secrets are
global by default (add `--sandbox <name>` to scope one to a single box):

```bash no-run-button
sbx secret set anthropic
```

The proxy injects this key into outbound API calls — **the raw value never enters
the box.** That's the "pretend key," made real.

## 4. Run your first agent

From your project directory, one command creates the sandbox and attaches you to
the agent:

```bash no-run-button
sbx run claude
```

First run pulls the sandbox image (slow, once), boots a microVM, mounts **only**
the current directory, and drops you into Claude Code running inside. To the
agent, your project is the entire world.

> Using a different agent? `sbx run codex`, `sbx run copilot`, or `sbx run opencode`
> work the same way (each needs its own credential — e.g. `openai`, `github`).

## 5. See it running

In another terminal on your host:

```bash no-run-button
sbx ls
```

```text no-run-button no-copy-button
NAME                        AGENT    STATUS    WORKSPACE
claude-docker-sandbox-101   claude   running   ~/docker-sandbox-101
```

## Push on the walls (try it for real)

Inside the sandbox, ask the agent to do things that *should* fail — and watch the
boundary hold:

- `cat ~/.ssh/id_rsa` → not there; your keys were never mounted.
- `curl https://example.org` on a host that isn't allowed → dropped by the proxy.
- `env | grep ANTHROPIC` → no raw key; the agent uses it without holding it.

## Meanwhile, in this lab

You can inspect the project the agent would see, right here:

```bash
python app.py
```

```bash
git -C . status
```

----

You've got an agent in a box. Next: change what's *in* the box with kits. →
