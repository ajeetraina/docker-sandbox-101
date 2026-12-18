# What is a sandbox?

> ⏱️ ~6 min · Start with the mental model, so every command after it has somewhere to land.

An AI coding agent is useful precisely because it can *act* — read your files,
run commands, install packages, call APIs. That's also exactly what makes it
risky to let one loose on your laptop. A **Docker Sandbox** gives the agent a
place to do all of that where a mistake — or a prompt injection — can't reach
the rest of your machine.

Think of it as a **box** you put around the agent.

## Four ideas, one picture

Here is the whole architecture on one page — the box, the guard, the key that
stays outside, and the kit that decides what's inside:

```mermaid no-run-button
flowchart LR
  subgraph HOST["🖥️ Your machine (host)"]
    PROJ["📁 Project directory"]
    KEY["🔑 OS keychain<br/>(your real API keys)"]
    OUT["🙈 ~/.ssh · cookies · other repos<br/>never enter the box"]
  end

  subgraph BOX["📦 Docker Sandbox — microVM<br/>own kernel · own Docker daemon"]
    AGENT["🤖 AI agent"]
    KIT["🧰 Kit<br/>agent + tools + rules"]
  end

  GUARD["🚪 Network proxy<br/>allowlist only you edit"]
  NET["🌐 Allowed hosts only"]

  PROJ -->|"mounted in — the only thing shared"| AGENT
  KIT --> AGENT
  AGENT -->|"every outbound call"| GUARD
  KEY -. "real key injected at the door" .-> GUARD
  GUARD --> NET
```

Read it as four ideas:

**1. The box — an isolated environment.**
The sandbox is a separate microVM with its own Linux kernel, its own Docker
daemon, and its own network stack. The *only* things from your computer that go
in the box are the things you choose — your project directory, and nothing more.
Your SSH keys, your browser cookies, your `~/Documents`, your other repos: none
of it is visible inside.

**2. The door guard — a network proxy.**
Every outbound request the agent makes leaves through a proxy you control. The
proxy checks each destination against an allowlist. The agent can't see or edit
that list — only you can. No raw TCP, no sneaky DNS: if it's not allowed, it
doesn't leave.

**3. The pretend key — credential injection.**
Your real API keys and tokens stay *outside* the box, in your OS keychain. When
the agent calls, say, the Anthropic API, the guard swaps in the real key on the
way out. The agent gets the *result* of using your account without ever holding
the key. It can't exfiltrate a secret it never had.

**4. Kits — what's in the box.**
A **kit** is a reusable bundle: an agent, the tools it needs, and the network
rules that go with them. Kits are how you change what's in the box without
building an image by hand. (You'll use one in lesson 4.)

## Why a microVM and not just a container?

A normal container shares the host kernel. That's fine for running *your* code,
which you trust. An agent is different: you're handing control to something that
decides its own next command. The hypervisor boundary — a separate kernel per
sandbox — is the actual security control here, not in-VM user permissions. (In
fact the agent has `sudo` inside the box, by design. The wall is the box, not
the lock on a door inside it.)

----

That's the whole mental model: **a box, a guard at the door, a pretend key, and
kits that decide what's inside.** Everything you do in the next lessons is one of
those four.

**Next:** why containers alone weren't enough — the trust boundary AI agents
introduced. →
