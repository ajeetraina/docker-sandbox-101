# From laptop to cloud

> ⏱️ ~8 min · The same box you ran in 101 — now on Docker-managed compute. Here's
> the why and the shape, before you run it.

In 101 and 201 the sandbox was a microVM **on your laptop**. That's perfect until
the work outgrows the machine: an agent doing long-horizon work (hours), many
agents at once, or a task that must keep running after you close the lid.
**Cloud Sandboxes** run the *exact same* microVM model on Docker-managed compute.

The point is that **the security model doesn't change**: own kernel, private
Docker daemon, a secrets proxy, and network policy — identical whether the box is
local or in the cloud. How much you can trust your agent shouldn't depend on
where it happens to run.

```mermaid no-run-button
flowchart LR
  subgraph YOU["🖥️ Your machine"]
    CLI["sbx --cloud …<br/>CLI / SDK"]
  end
  subgraph CLOUD["☁️ connect.docker.com — control plane"]
    PROXY["🚪 secrets proxy<br/>+ network policy"]
    subgraph VM["📦 Cloud sandbox · microVM"]
      AGENT["🤖 agent + private Docker daemon"]
    end
  end
  REPO["🌐 git repo / allowed hosts"]

  CLI -->|"create · attach · exec"| PROXY
  PROXY --> AGENT
  AGENT -->|"outbound (policed)"| PROXY
  PROXY --> REPO
```

## What's different in the cloud

- **Separate state.** A cloud sandbox can't mount a host workspace or use host
  hardware; its secrets, policy, ports, and lifecycle are managed in the cloud.
  You clone a repo *into* it instead of bind-mounting.
- **Sizes.** `micro` (1 vCPU/2 GB) → `xl` (16/32). You pick per sandbox.
- **TTL + billing.** Sandboxes have a time-to-live (default 1h, 24h cap) and bill
  only while running. A `--on-timeout` action decides what happens when the TTL
  lapses: `stop`, `restart`, or `delete`.
- **Move either way.** Start local, finish in the cloud (or back):

```bash
sbx move my-project --to cloud
```

Everything in this terminal is **simulated** — click **Run** to try the diagnose
and move commands. (`my-project` is the name of a *local* sandbox; `move` asks you
to confirm, because the host workspace bind mount doesn't travel — only the
sandbox's own filesystem does.)

```bash
sbx diagnose --cloud
```

```bash
sbx move my-project --to cloud
```

> This lab follows the open demo repo
> [`ajeetraina/docker-cloud-sandboxes-demo`](https://github.com/ajeetraina/docker-cloud-sandboxes-demo),
> which wraps these commands in small `launch.sh` / `teardown.sh` scripts. You'll
> run the commands those scripts run.

----

**Same box, bigger machine, nothing to babysit.** Next: bring one up. →
