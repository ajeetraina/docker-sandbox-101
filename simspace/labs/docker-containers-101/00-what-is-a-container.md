# What is a container?

> ⏱️ ~12 min · Start with the mental model, so every command in the next lessons has somewhere to land.

Say you join a team building a to-do app — a Node.js backend, a React frontend,
a database. You clone the repo and... is your Node.js the same version as your
teammates'? As the CI server's? As production's? That gap — "works on my
machine" — is the problem containers solve.

A **container** packages an app together with everything it needs to run, so it
runs the same way everywhere.

## What a container is

A container is an ordinary **process** on your computer — a Node.js server, say —
that runs in **isolation**:

- **Its own filesystem.** It sees only the files it was started with: its own OS
  files, its own Node.js, its own libraries. Not the rest of your disk.
- **Its own view of the system.** Its own processes, network interfaces, and
  hostname — not your machine's.
- **Limits you can set.** Cap how much memory and CPU it may use.

Because everything the app needs is *inside*, a container doesn't depend on what
happens to be installed on your machine. You usually run **one container per part
of an app**: one for the backend, one for the database.

## Containers versus virtual machines

A **virtual machine** also isolates software — but by pretending to be a whole
computer. Every VM boots its own complete operating system, including its own
**kernel**.

A container doesn't. It's still just a process, so every container on a machine
**shares that machine's kernel**. That's why a container starts in about a second,
and why one machine can run many.

| | Virtual machine | Container |
|---|---|---|
| **Boots an OS?** | Yes — full guest OS + kernel | No — shares the host kernel |
| **Start time** | Tens of seconds | ~1 second |
| **Isolation** | Stronger (hardware boundary) | Kernel-enforced |
| **Size** | Gigabytes | Megabytes |

The trade-off: a VM's isolation is stronger. In practice you use **both** — cloud
servers are usually VMs that each run many containers. (On macOS and Windows,
Docker runs your Linux containers inside one small Linux VM it manages, because
Linux containers need a Linux kernel to share.)

## What an image is

If a container is an isolated process with its own filesystem, where do those
files come from? From an **image** — a package of everything a container needs to
start: the OS files, the language runtime, the app's dependencies and code, and
settings such as which command to run.

Two properties make images useful:

- **Images are immutable.** Once built, an image never changes. Ten containers
  from the same image start from exactly the same files. To change an image, you
  build a *new* one.
- **Images are made of layers.** Each layer is a set of file changes. A Node.js
  image is a Debian base layer, then the Node runtime, then your dependencies,
  then your code.

When a container starts, it uses the image's layers **as they are** and adds one
thin **writable layer** on top. Anything the running app writes — a new to-do —
goes into *that* layer, never the image. Which explains two things you'll hit
early: **remove a container and you remove what it wrote** (to keep data, store it
outside — lesson 3), and **one image runs many cheap containers** (they share the
read-only layers).

## Reading an image name

Images live in a **registry**. The full name
`docker.io/library/node:22-slim` has three parts:

| Part | Example | What it is |
|---|---|---|
| **Registry** | `docker.io` | The service that stores images (Docker Hub, the default) |
| **Repository** | `library/node` | One named collection of images, usually for one app |
| **Tag** | `22-slim` | One image in that repository — a version or variant |

Docker Official Images live in the special `library` namespace, which you can
leave out — so `node:22-slim` and `docker.io/library/node:22-slim` are the same
image.

You can see all of this in one command. `docker pull` downloads an image from a
registry *without* running it:

```bash terminal-id=host
docker pull node:24-slim
```

Watch each **layer** arrive — some are pulled, some are `Already exists` (shared
with an image you already have).

## Trusted images on Docker Hub

Not every image is equal. Four kinds are worth knowing:

- **Docker Official Images** — a curated set for OSes, runtimes, and common tools
  (`ubuntu`, `node`, `python`, `mysql`); documented and regularly updated.
- **Docker Hardened Images** — minimal, production-ready bases Docker maintains
  with near-zero known CVEs, shipped with signed security metadata (SBOM +
  provenance).
- **Verified Publisher** — from commercial vendors whose identity Docker verified.
- **Docker-Sponsored Open Source** — from projects in Docker's sponsorship program.

----

That's the model: **a container is an isolated process; an image is the immutable,
layered package it starts from; a registry is where images live.** Next: run one. →
