# Bring up an agent in the cloud

> ⏱️ ~15 min · The `launch.sh` → `attach` → `teardown.sh` loop, by hand.

The demo repo's `launch.sh` is only a thin wrapper. Its core is two commands in a
specific order, plus a precondition check. Read it (it's in your workspace):

```bash
cat launch.sh
```

The one rule that bites people: **store secrets *before* you create the box.** A
cloud secret only reaches sandboxes created *after* it's stored — the proxy wires
it in at creation. Everything here is **simulated** — click **Run**.

## 1. Store the agent credential (before create)

The real key goes to the cloud secrets proxy, not into the box:

```bash
sbx secret set openai --cloud
```

> **Note:** `--cloud` is a global flag, so `sbx --cloud secret set openai` and
> `sbx secret set openai --cloud` are identical. This lab writes it *after* the
> subcommand; the `launch.sh` script writes it before. Same command either way.

> `launch.sh` does this as `echo "$OPENAI_API_KEY" | sbx --cloud secret set
> openai` so nothing is typed interactively. Claude uses `anthropic` (with
> `--oauth` for a subscription); Gemini uses `google`.

## 2. Bring up the cloud sandbox, detached

```bash
sbx run -d --name codex-demo --cpus 1 --memory 2g --ttl 4h codex --cloud
```

> Curious about the ordering rule? Run this **before** step 1 — the lab stops you
> with the exact fix, because the box would boot with no credential.

`-d` detaches (it keeps running without your terminal). `--ttl 4h` sets the
lifetime; `--cpus/--memory` pick the size.

## 3. Attach, list, and tear down

Attach whenever — the session was running the whole time:

```bash
sbx attach codex-demo --cloud
```

```bash
sbx ls --cloud
```

When you're done, **always tear it down** — a running box bills, and that's the
whole job of `teardown.sh`:

```bash
sbx rm --force codex-demo --cloud
```

> `teardown.sh` (also in your workspace — `cat teardown.sh`) is literally
> `sbx --cloud rm --force "$NAME"`. launch.sh and teardown.sh are mirror images.

----

**An agent is running in the cloud, and you can kill it from one line.** Next:
make sure it can only reach what you allow. →
