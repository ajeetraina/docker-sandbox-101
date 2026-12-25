# Teach the agent

> ⏱️ ~10 min · Slides: 201, step 14. Installing Playwright is not enough. The agent must
> know that it is there and how to use it.

| | Skill | Context |
|---|---|---|
| **What** | Steps for one task | Facts |
| **When** | The agent uses it when the task comes up | The agent can always look it up |
| **In our kit** | How to take a screenshot and check it | There is no window, and only one site is open |

## Line by line

```yaml no-run-button
69    - type: com.docker.sandbox/agent-skill@1
70      optional: true
71      name: Take a screenshot
72      config:
73        path: /usr/share/my-playwright/take-screenshot
74
75    - type: com.docker.sandbox/agent-context@1
76      config:
77        contentFile: ./context.md
```

| Lines | Part | What it does |
|---|---|---|
| 69 to 71 | `agent-skill` | Steps for one task: take a screenshot and check it. |
| 72 to 73 | `path` | The folder in the image that holds SKILL.md. |
| 75 | `agent-context` | Facts the agent can always look up. |
| 76 to 77 | `contentFile` | Read the text from context.md, next to the YAML. |

Skills in a kit work in local sandboxes only for now, so line 70 says `optional`. You will
see why that matters in 301.

## Read the skill and the context

```bash
cat my-playwright/take-screenshot/SKILL.md
```

```bash
cat my-playwright/context.md
```

## Check that the agent has them

The skill is in the folder where the agent looks for skills:

```bash
sbx exec web-test sh -c 'ls ~/.claude/skills/take-screenshot'
```

And the context is listed in the agent's `CLAUDE.md`:

```bash
sbx exec web-test sh -c 'grep -i playwright ~/.claude/CLAUDE.md'
```

## Ask the agent

On your own machine, open the agent and give it a task:

```bash no-run-button
sbx run --name web-test
```

```text no-run-button
Change the heading in hello.html. Then take a screenshot and tell me how the page looks.
```

In 101 the agent could write this page but not see it. Now it can check its own work.

----

**The agent knows its tools.** Next: write the whole setup down in one file. →
