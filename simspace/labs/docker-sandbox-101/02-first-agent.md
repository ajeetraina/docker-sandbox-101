# Run your first AI agent in a Docker Sandbox

> ⏱️ ~15 min · Run a real agent on your own project, and push on each wall of the
> sandbox yourself.

Everything in this terminal is **simulated** — no real Docker, no real network,
no key leaves anywhere. That lets you build the muscle memory for the exact
commands you'd run for real. Click **Run** on each block.

## 1. Install the sbx CLI

The `sbx` CLI is the whole tool. On macOS:

```bash
brew install docker/tap/sbx
```

> Docker Desktop is **not** required — `sbx` runs its own microVMs. On Windows:
> `winget install -h Docker.sbx`.

## 2. Log in and pick a network policy

```bash
sbx login
```

Notice the three policies it offers. **Balanced** (deny-by-default plus the
common dev sites) is the recommended starting point — the door guard is on, but
npm and PyPI still work. You can tighten or loosen it per sandbox later.

## 3. Store your agent's credentials

Your key goes into the OS keychain, *outside* any sandbox:

```bash
sbx secret set -g anthropic
```

The `-g` makes it global (available to every sandbox you create). Read the
output: the proxy injects this key into outbound API calls — **the raw value
never enters the box.** That's the "pretend key" from lesson 1, made concrete.

## 4. Run your first agent

From your project directory, one command creates the sandbox and drops you into
the agent:

```bash
sbx run claude
```

First run pulls the sandbox image (slow, once). Then it boots a microVM, mounts
*only* your current directory, and attaches you to Claude Code running inside.
From the agent's point of view, your project is the entire world.

## 5. See it running

Open a second shell on your host and list what's alive:

```bash
sbx ls
```

One sandbox, one agent, one workspace. That's your first agent, boxed.

## Push on the walls

Try to break out (all simulated here, but these are real behaviors).

The agent can't read `~/.ssh`, because it isn't mounted:

```bash
cat ~/.ssh/id_rsa
```

An outbound call to a host that isn't allowed is dropped by the proxy:

```bash
curl https://evil.example.com
```

The agent never sees your `anthropic` key, even while using it:

```bash
printenv ANTHROPIC_API_KEY
```

----

**You've got an agent in a box.** Next: change what's *in* the box with kits. →
