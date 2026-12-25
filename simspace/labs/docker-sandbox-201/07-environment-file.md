# sbxenv.yaml: write it all down

> ⏱️ ~10 min · Slides: 201, step 19. One file in place of a long command.

You saw `sbxenv.yaml` in 101. Now it also lists a kit and its values:

```yaml no-run-button
 1  schemaVersion: "1"
 2  name: web-test-env
 3  agent: claude
 4  kits:
 5    - source: ./my-playwright
 6      args:
 7        site: example.com
 8        screen: mobile
 9  workspace: .
```

| Lines | Part | What it does |
|---|---|---|
| 1 | `schemaVersion` | This is an environment file, not a kit. Its version is "1". |
| 2 to 3 | `name, agent` | The sandbox name, and the workload: Claude Code. |
| 4 to 5 | `kits, source` | Add your Playwright kit from this folder. |
| 6 to 8 | `args` | The site to test and the screen size. |
| 9 | `workspace` | Share this folder with the sandbox. |

> **Two version numbers.** A kit file has `schemaVersion: "3"`. An environment file has
> `schemaVersion: "1"`. They are different formats.

## Preview it

`plan` changes nothing:

```bash
sbx env plan
```

## Run it

```bash
sbx env run
```

Approve the workspace when asked. Everyone who has this folder gets the same sandbox with
the same command. Check the screen size:

```bash
sbx env exec -- printenv SCREEN
```

This time you should see `mobile`, from line 8.

----

**One kit, one file.** Next: publish the kit, so your team can use it by name. →
