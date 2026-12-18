# Sample project — Docker Sandboxes 101

A deliberately tiny project, the kind of thing you'd hand an AI coding agent
inside a Docker Sandbox.

- `app.py` — a one-function Python program the agent (or you) can run and change.
- `.sbxenv.yaml` — the sandbox environment definition this course builds toward.
  On your own machine, `sbx env run` from here creates the sandbox it describes.

Run it:

```bash
python app.py
```

This folder is cloned into the Labspace at startup, so the lab's terminal and
editor operate on these real files.
