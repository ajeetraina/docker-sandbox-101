# Customize your sandbox with kits

A bare sandbox has the agent and your project. Real work needs more — a runtime, a
linter, a test runner, maybe one extra host. **Kits** add those: reusable bundles
of tools, config, and the network rules that go with them. Run the `sbx` commands
on your own machine.

## First, open a door — on purpose

Say you want the agent to test a website, `example.com`. The Balanced policy doesn't open
it. *You* allow it:

```bash no-run-button
sbx policy allow network example.com
```

**You** added that host — not the agent. The agent can now reach it but couldn't
have opened the door itself; it can't even see the allowlist.

> ⚠️ Deny always beats allow. And `example.com` does **not** match
> `api.example.com` — wildcards (`*.example.com`) and the root are separate rules.
> Be explicit. Review what's allowed with `sbx policy ls` and what actually
> happened with `sbx policy log`.

## Put real tools in the box with a kit

An agent can write a web page, but it can't look at it, because there is no browser in the
sandbox. A kit fixes that. `sbx/playwright` adds [Playwright](https://playwright.dev), a
tool for testing web pages, and a Chromium browser that runs without a window:

```bash no-run-button
sbx run claude --name claude-playwright --kit sbx/playwright
```

A kit is layered in when a sandbox is **created**, so `--name` makes a second
sandbox next to the one from the last lesson (re-using that name fails with
*"--kit can only be used when creating a new sandbox"*). The kit's install hooks
run **and** the network rules the tool needs come *with* the kit, so you don't
allow them one by one.

Ask the agent: *"Make a simple web page called hello.html, take a screenshot of it with
Playwright, and tell me how it looks."* You use the same example in 201 and 301.

## What a kit bundles

| A kit can carry | Example |
|---|---|
| **Tools** | a browser, Python, Node, a database client |
| **The agent itself** | swap Claude Code for Codex, Copilot, or OpenCode |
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
