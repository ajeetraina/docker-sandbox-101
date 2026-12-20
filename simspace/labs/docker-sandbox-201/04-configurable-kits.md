# Make your kits configurable

> ⏱️ ~20 min · Turn a single-use kit into one that serves many projects — then
> capture the whole setup in `sbxenv.yaml`.

Hardcoding `team: payments` and `staging` into a kit means every team forks it.
**Kit arguments** fix that: the kit *declares* named values, and the sandbox
*answers* them at creation time. You reference them with `${{ kit.args.name }}` —
deliberately distinct from shell `$VAR`.

The `acme-api` kit already declares two:

```yaml no-run-button
args:
  team:
    required: true
    pattern: "^[a-z][a-z0-9-]*$"      # validated before the sandbox is created
  environment:
    default: staging
    enum: [staging, production]        # exact accepted set
    env: ACME_ENV                      # also exposed as an env var
```

…and uses them in its capabilities:

```yaml no-run-button
allow: [ "api.${{ kit.args.environment }}.acme.example.com:443" ]
```

Everything is **simulated** — click **Run**.

## 1. Create a sandbox with a kit argument

```bash
sbx create sbx/shell:1.1.0 --name acme-payments --kit ./acme-api --kit-arg team=payments
```

> Try it **without** `--kit-arg team=...` first — because `team` is `required`,
> creation refuses with the exact message and the fix. Validation happens *before*
> the box is built, so a bad value never reaches runtime.

The output shows the args validated and `ACME_ENV` set: `team` came from your
flag, `environment` fell back to its `default`, and its `env:` mapping exported
it into the sandbox — all from one unchanged kit. A descriptor can also
interpolate `${{ kit.args.<name> }}` into its own fields. (Build-phase args use `buildArg:` instead and resolve at image build; secrets
never go through args — they're plain text.)

## 2. Capture the kit + args in `sbxenv.yaml`

Typing flags every time is the old "run these ten commands" problem. `sbxenv.yaml`
is the `compose.yaml` for a sandbox: agent, kits, **and the args each kit needs**,
declared once and checked into the repo.

```bash
cat sbxenv.yaml
```

Note `agent: shell` — the agent name must match the workload kit (`sbx/shell`),
or `sbx env` refuses with *agent "claude" does not match agent kit name "shell"*.
The `kits:` list mixes a published workload with a **local kit source plus
its args** — the exact thing you just passed on the command line, now recorded:

```yaml no-run-button
kits:
  - sbx/shell:1.1.0
  - source: ./acme-api
    args:
      team: payments
      environment: staging
```

Reproduce it with one command — anyone who clones the repo gets the identical box:

```bash
sbx env run
```

----

**One kit, many projects, one shareable file.** Last stop: publish your kit so a
whole team can pull it by name. →
