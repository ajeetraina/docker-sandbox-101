# What is a sandbox?

👋 Welcome to **Docker Sandboxes 101**. By the end of this lab you'll be able to:

- Explain the Docker Sandbox mental model — **box, door guard, pretend key, kits**
- Run a real AI coding agent inside a sandbox with the `sbx` CLI
- Customize a sandbox with a **kit** and a **network rule** — no Dockerfile
- Capture a whole environment in **`.sbxenv.yaml`** and reproduce it with one command

> **How this lab works.** This is a *real* environment: the terminal, the editor,
> and the sample project are all live. Commands that explore the project run right
> here (look for the ▶ **Run** button). The `sbx` commands that create sandboxes
> are **copy-only** — `sbx` provisions microVMs on *your* machine, which can't
> nest inside this lab container. Copy them and run them on your own laptop to
> follow along for real.
>
> Prefer a zero-install, fully simulated version? See the sibling **Simspace**
> edition of this course.

## The mental model

An AI coding agent is useful because it can *act* — read files, run commands,
install packages, call APIs. That's also what makes it risky on your laptop. A
**Docker Sandbox** is a box you put around the agent so a mistake — or a prompt
injection — can't reach the rest of your machine.

Four ideas, one picture:

1. **The box — an isolated environment.** A separate microVM with its own kernel,
   its own Docker daemon, and its own network. Only what you choose goes in —
   your project, nothing else. No SSH keys, no browser cookies, no other repos.

2. **The door guard — a network proxy.** Every outbound request leaves through a
   proxy you control, checked against an allowlist. The agent can't see or edit
   that list. If a destination isn't allowed, it doesn't leave.

3. **The pretend key — credential injection.** Your real keys stay *outside* the
   box in your OS keychain. The guard swaps in the real key on the way out, so
   the agent uses your accounts without ever holding the key.

4. **Kits — what's in the box.** A reusable bundle of an agent, its tools, and the
   network rules they need. Kits change what's in the box without building an
   image by hand.

## Explore the sample project

A tiny project is mounted in this lab — the same kind of thing you'd hand an
agent. Look around for real:

```bash
ls -a
```

```bash
cat app.py
```

```bash
cat .sbxenv.yaml
```

That `.sbxenv.yaml` is where this course is headed: a file that declares the
whole sandbox. We'll build up to it.

----

Next: why a container alone wasn't enough, and what the agent changed. →
