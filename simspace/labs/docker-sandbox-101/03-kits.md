# Customize your sandbox with kits

> ⏱️ ~12 min · Change what's in the box — from the tools the agent has to the
> agent itself — without building anything.

A bare sandbox has the agent and your project. Real work usually needs more:
a language runtime, a linter, a test runner, maybe access to one extra host.
**Kits** are how you add those — reusable bundles of tools, config, and the
network rules that go with them.

## First, open a door — on purpose

Say you want the agent to test a website, `example.com`. The Balanced policy doesn't
open it. *You* decide to allow it:

```bash
sbx policy allow network example.com
```

Read the output carefully. **You** added that host, not the agent. The agent
can now reach it, but it couldn't have opened that door itself — it can't even
see the allowlist. This is the door guard working as designed.

> ⚠️ Deny always beats allow. And `example.com` does **not** match
> `api.example.com` — wildcards (`*.example.com`) and the root are separate
> rules. Be explicit.

## Now, put real tools in the box

In the last lesson the agent made `hello.html`, but it couldn't see it. A kit fixes that.
`sbx/playwright` adds [Playwright](https://playwright.dev), a tool for testing web pages,
and a Chromium browser that runs without a window:

```bash
sbx run claude --name claude-playwright --kit sbx/playwright
```

A kit is layered in when a sandbox is **created**, so this makes a second
sandbox (`--name claude-playwright`) next to the one from the last lesson. Watch the
output: the kit's install hooks run, and the network rules the tool needs (its
download hosts) come *with* the kit, so you don't allow them one by one. The
agent gets a ready workbench and exactly the outbound access that workbench
requires.

Now take a picture of the page with the browser inside the sandbox:

```bash
sbx exec claude-playwright bash -lc "playwright screenshot file:///Users/you/docker-sandbox-101/hello.html hello.png"
```

On a real machine, `hello.png` lands in your project folder. You didn't install a browser
tool on your own computer.

## What a kit actually bundles

| A kit can carry | Example |
|---|---|
| **Tools** | a browser, Python, Node, a database client |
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
