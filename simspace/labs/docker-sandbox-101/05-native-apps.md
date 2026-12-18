# Integrating sandboxes into native apps

> ⏱️ Optional · ~12 min · An optional extra if you'd rather drive the agent from
> the desktop app you already use.

Everything so far has been the `sbx` CLI. That's the foundation — but it isn't
the only way in. The same sandbox boundary is available from a **desktop app** and
from **your own application code**, so you can keep the box and change the
driver's seat.

## From the desktop

If you use Docker Desktop, the `docker sandbox` subcommand surfaces the same idea
inside an app you already have open. You get the box, the guard, and the pretend
key without living in the terminal. (It's a more limited surface than the full
`sbx` CLI — think of it as the friendly front door, not the whole house.)

## From your own app

The real unlock is programmatic. A sandbox is a resource your application can
create, drive, and tear down — which means you can build a product that runs
*user-supplied* or *agent-generated* code safely:

- A coding assistant that executes what it writes, per user, in a fresh box.
- A CI step that runs an agent on a pull request inside a disposable sandbox.
- A platform where each customer's agent gets its own kernel, proxy, and keys.

The pattern is always the same three walls you learned in lesson 1 — isolation,
a proxied network, injected credentials — now created on demand from code instead
of by hand.

## Where this goes next

This is the seam between 101 and the rest of the ladder:

- **201** picks up *authoring your own kits* — packaging your team's tools and
  policy so `sbx run --kit your-org/your-kit` just works.
- **301** picks up the *Sandboxes API and SDK* — creating and orchestrating
  sandboxes from your own backend, at scale, in production.

----

## 🎉 You finished Docker Sandboxes 101

You can now:

- explain the **box / guard / pretend key / kits** model and *why* an agent needs
  a boundary a container doesn't give;
- `install` → `login` → `secret set` → `run` an agent in a real sandbox;
- customize it with a **network rule** and a **kit**, no Dockerfile;
- capture the whole environment in **`.sbxenv.yaml`** and reproduce it with
  `sbx env run`.

Next stop: **Docker Sandboxes 201** — authoring kits, network policy in depth,
and credential management. See the roadmap in the repo README.
