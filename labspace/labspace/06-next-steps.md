# Next steps

## Optional: driving sandboxes from apps

Everything so far used the `sbx` CLI — the foundation, but not the only way in.

**From the desktop.** If you use Docker Desktop, the `docker sandbox` subcommand
surfaces the same box, guard, and pretend key inside an app you already have open
— a friendlier front door than the terminal (and a more limited one).

**From your own code.** A sandbox is a resource your application can create, drive,
and tear down. That's what lets you build a product that runs *user-supplied* or
*agent-generated* code safely — a coding assistant that executes what it writes, a
CI step that runs an agent on a PR in a disposable box, a platform where each
customer's agent gets its own kernel, proxy, and keys. Same three walls, created on
demand. See the **Sandboxes API and SDK** in the docs.

## 🎉 You finished Docker Sandboxes 101

✅ You can now:

- explain the **box / guard / pretend key / kits** model and *why* an agent needs
  a boundary a container doesn't give;
- `install` → `login` → `secret set` → `run` an agent in a real sandbox;
- customize it with a **network rule** and a **kit**, no Dockerfile;
- capture the environment in **`.sbxenv.yaml`** and reproduce it with `sbx env run`.

## Where to go next

- **Docker Sandboxes 201 — Customizing & authoring:** author your own kits,
  network policy in depth, credential and secret management, multi-workspace and
  branch mode, CI integration.
- **Docker Sandboxes 301 — Production & platform:** build and distribute kits,
  team `.sbxenv.yaml` environments, security hardening and the microVM threat
  model, the Sandboxes API/SDK, and sandboxes in CI/CD at scale.

See the roadmap in the repository README, and the official docs at
[docs.docker.com/ai/sandboxes](https://docs.docker.com/ai/sandboxes/).

🎉 Well done!
