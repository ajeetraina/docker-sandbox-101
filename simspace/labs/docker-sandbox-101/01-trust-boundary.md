# Why AI agents need a new trust boundary

> ⏱️ ~2 min · The reasoning behind the design, for anyone who already knows
> containers and wonders why they aren't enough.

You already know how to isolate a *workload*. So why a whole new thing for an
agent?

## The shift: from running code you wrote to running decisions a model makes

When you `docker run` your app, you're executing code **you** wrote and reviewed.
The trust boundary is clear: the container protects the host from bugs in code
you already chose to run.

An agent flips that. You don't know its next command before it issues it. The
model decides — influenced by your prompt, by files in the repo, by the contents
of a web page it just fetched. A malicious README, a poisoned dependency, a
"helpful" comment in an issue can all become *instructions* the agent follows.
This is **prompt injection**, and no code review catches it, because there's no
code to review until the moment it runs.

## Three things the new boundary has to do

| Concern | Container alone | Docker Sandbox |
|---|---|---|
| **Blast radius** — a bad command shouldn't reach the host | Shares host kernel | Separate kernel per microVM |
| **Exfiltration** — the agent shouldn't phone secrets home | Network wide open by default | Proxy allowlist you control |
| **Credential theft** — a leaked key is forever | Keys mounted as env vars | Keys injected at the proxy; never enter the box |

A container is built to keep *your workload's bugs* away from the host. A sandbox
is built to keep an *autonomous actor* — one that may be working against you —
inside a boundary it can't reason its way out of.

## The asymmetry that makes it safe

The design is deliberately lopsided: **the agent operates under constraints; you
keep the controls.** It can use your accounts but can't read your keys. It can
reach allowed hosts but can't change the allowlist. It can do anything inside the
box but can't see outside it.

That asymmetry is the whole point. Give the agent enough room to be useful, and
not one inch more.

----

**Next:** enough theory — run a real agent in a sandbox and push on each wall
yourself. →
