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
sbx secret set anthropic
```

Service secrets are global by default (available to every sandbox you create);
add `--sandbox <name>` to scope one to a single box. The proxy injects this key
into outbound API calls — **the raw value never enters the box.** That's the "pretend key" from lesson 1, made concrete.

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

## 6. Give the agent a task

Ask it to make a small web page. On a real machine you type this in the Claude Code
window. Here, one command does the same:

```bash
sbx exec claude-docker-sandbox-101 claude -p "Make a simple web page called hello.html"
```

The project folder is shared, so the page is on your machine too:

```bash
cat hello.html
```

The agent wrote the page, but it can't look at it, because there is no browser in the
sandbox. The next lesson fixes that. You use this page again in 201 and 301.

## Push on the walls

Try to break out. On a real machine, open a shell in the box with
`sbx exec -it claude-docker-sandbox-101 bash` (or ask the agent to run these);
here, just click **Run**. The output is what sbx v0.57 really prints.

Your `~/.ssh` isn't mounted, so the keys aren't there:

```bash
cat ~/.ssh/id_rsa
```

A host that isn't on your allowlist is held at the proxy until you approve it:

```bash
curl https://example.org
```

The agent never sees your `anthropic` key, even while using it. The proxy adds
it on the way out:

```bash
printenv | grep -i anthropic
```

----

**You've got an agent in a box.** Next: change what's *in* the box with kits. →
