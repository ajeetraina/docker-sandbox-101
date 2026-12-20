# Give your agents reusable skills

> ⏱️ ~20 min · Package your team's conventions once, so every agent in every
> sandbox already knows them.

Two capabilities carry knowledge into a sandbox, and the difference is worth
getting right:

| | `agent-skill@1` | `agent-context@1` |
|---|---|---|
| **What** | a *procedure* the agent runs when relevant | *facts* always in view |
| **When** | invoked on demand (a `SKILL.md`) | loaded every session |
| **Use for** | "how to write a changelog entry" | "ticket IDs look like ACME-123" |

Use a **skill** for a multi-step task the agent should follow precisely; use
**context** for always-true facts. The `acme-skills` kit ships both. Everything
here is **simulated** — click **Run**.

## The kit: `acme-skills`

The descriptor points at a skill directory in the image and a context file:

```yaml no-run-button
# syntax=docker/sandbox-kit:3
schemaVersion: "3"
kind: mixin
displayName: Acme team skills
capabilities:
  - type: com.docker.sandbox/agent-skill@1
    name: Changelog entry
    config:
      path: /usr/share/acme-skills/changelog-entry   # must exist in the image
  - type: com.docker.sandbox/agent-context@1
    config:
      contentFile: ./context.md
```

The skill itself is just Markdown — a `SKILL.md` with a name/description and
numbered steps, plus a `references/format.md` it can open. The build **refuses to
ship a declared skill whose `SKILL.md` isn't in the image** — so a kit can't
advertise a skill it doesn't carry.

## 1. Build the skills kit

```bash
docker buildx build -f acme-skills/acme-skills.yaml -t acme-skills:dev acme-skills/
```

## 2. Expose the skill to an agent

Compose it with the Claude agent mixin:

```bash
sbx run sbx/shell:1.1.0 --name acme-skills-demo --kit sbx/claude-mixin:2.1.329 --kit ./acme-skills
```

Three kits compose here (the `sbx/shell` workload, the Claude mixin, and yours):

```bash
ls /usr/share/sandbox/kit/
```

The skill lands in the agent's skills directory (`~/.claude/skills/changelog-entry`)
and the context is indexed into `~/.claude/CLAUDE.md`. Now the agent knows *how* to write a changelog
entry **and** that it always should — without you pasting conventions into every
session.

> Sandboxes connects *sources* (your kit's files) to *destinations* (the agent's
> skills dir). You declare what the kit provides; the runtime wires it in.

----

**Your conventions travel with the box.** Next: let the agent call a real service
— without ever handing it the token. →
