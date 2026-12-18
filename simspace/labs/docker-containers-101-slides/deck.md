<!--
layout: title
-->

# Docker Containers 101

What a container is, how to run one, and how to run many together.

Note: Welcome. By the end of this deck you'll know what a container and an image actually are, how to run and configure one, how to keep its data, and how to run a whole app with one command. Then you'll do it for real in the lab.

---

# What you'll leave with

- **Container, image, registry** — and how to read an image name
- `build` → `run` → publish a **port** → look **inside**
- Keep data with **volumes** and **bind mounts**
- Run an app *and* its database with one **`compose.yaml`**

Note: Four beats. The vocabulary, the run flow, persistence, and Compose.

---

<!--
layout: section
-->

# 1 · What is a container?

Note: Start with the mental model so every command later has somewhere to land.

---

# The "works on my machine" problem

You join a team building a to-do app — Node.js backend, a database.

Then the questions start: *is your Node.js the same version as your teammate's? As CI's? As production's?*

**A container packages an app with everything it needs to run** — so it runs the same way everywhere.

Note: That gap between machines is the problem containers solve. Everything the app needs travels with it.

---

# A container is an isolated process

Not a tiny computer — an **ordinary process** with its own view of the world:

- **Its own filesystem** — only the files it was started with
- **Its own processes, network, hostname** — not your machine's
- **Limits you set** — how much CPU and memory it may use

One container per part of an app: one for the backend, one for the database.

Note: It's still just a process on your machine. The isolation is what makes it feel like its own box.

---

# Container vs. virtual machine

| | Virtual machine | Container |
|---|---|---|
| **Boots an OS?** | Yes — full guest OS + kernel | No — shares the host kernel |
| **Start time** | Tens of seconds | ~1 second |
| **Size** | Gigabytes | Megabytes |
| **Isolation** | Stronger (hardware) | Kernel-enforced |

A VM pretends to be a whole computer. A container shares the host kernel — so it's smaller and starts in about a second. In practice you use **both**.

Note: On macOS and Windows, Docker runs your Linux containers inside one small Linux VM it manages — because Linux containers need a Linux kernel to share.

---

# What an image is

A container's files come from an **image** — the package it starts from.

:::fragment
**Images are immutable.** Built once, never change. Ten containers from one image start identical. To change it, build a new one.
:::

:::fragment
**Images are made of layers.** A Debian base, the Node runtime, your dependencies, your code — each a set of file changes.
:::

:::fragment
A running container adds one thin **writable layer** on top. Remove the container and you remove what it wrote. *(Keep reading — lesson 3.)*
:::

Note: Immutable and layered. Those two properties explain cheap containers and disappearing data.

---

# Reading an image name

`docker.io/library/node:22-slim`

| Part | Example | What it is |
|---|---|---|
| **Registry** | `docker.io` | where images live (Docker Hub, the default) |
| **Repository** | `library/node` | one app's collection of images |
| **Tag** | `22-slim` | one version or variant |

`library` is the namespace for **Docker Official Images** — so `node:22-slim` and the full name are the same image.

Note: Also worth knowing: Docker Hardened Images (minimal, near-zero CVEs), Verified Publisher, and Docker-Sponsored Open Source.

---

<!--
layout: section
-->

# 2 · Run your first container

Note: Four flags do almost everything.

---

# build → run → publish

```bash no-run-button
# Build the image straight from a Git repo
docker build -t todo-app https://github.com/docker/getting-started-todo-app.git

# Run it: -d detached, --name a handle, -p publish a port
docker run -d --name todo -p 3000:3000 todo-app

# -p HOST:CONTAINER — left is your machine, right is inside the container
curl http://localhost:3000/api/greeting
```

A container has its **own** network — without `-p`, nothing on your machine can reach it.

Note: Host ports must be unique; the container port just matches where the app listens. To run a second copy, change only the left number: -p 8080:3000.

---

# Run it — live

Everything here is **simulated**. Click **Run** down the sequence:

```bash terminal-id=demo
docker build -t todo-app https://github.com/docker/getting-started-todo-app.git
```

```bash terminal-id=demo
docker run -d --name todo -p 3000:3000 todo-app
```

```bash terminal-id=demo
docker ps
```

```bash terminal-id=demo
curl http://localhost:3000/api/greeting
```

::terminal{id=demo height=300}

Note: This is the exact scripted flow from the lab, wired to the same simulator. Build, run, list, hit it with curl — Hello world.

---

# One image, many containers

- Run a **second copy** on another host port: `-p 8080:3000`
- Each has its **own writable layer** — a to-do on 3000 won't show on 8080
- **Look inside** with `docker exec todo cat /etc/os-release` → Debian, on any host
- **Reconfigure at startup** with `-e VAR=value` — no rebuild

Note: exec proves the isolation: its own processes, its own OS userland, its own hostname. It only shares the kernel.

---

<!--
layout: section
-->

# 3 · Keep data with volumes & bind mounts

Note: The writable layer dies with the container. Here's how to keep what matters.

---

# Two ways to persist

Store data **outside** the container:

| | **Named volume** | **Bind mount** |
|---|---|---|
| **Lives in** | Docker's storage | a host folder you pick |
| **Managed by** | Docker (`docker volume …`) | you |
| **Best for** | databases, caches | source code, config |

```bash no-run-button
docker run -d --name todo -v todo-data:/etc/todos todo-app          # named volume
docker run -d --name todo -v "$(pwd)/data:/etc/todos" todo-app      # bind mount
docker run -d --name todo -v "$(pwd)/data:/etc/todos:ro" todo-app   # read-only
```

> **The rule:** if the *app* owns the data, use a volume. If *you* own the files and want to edit them, use a bind mount.

Note: A bare name is a volume; a path starting with / or $(pwd) is a bind mount. Append :ro to make it read-only.

---

<!--
layout: section
-->

# 4 · Many containers, one command

Note: Real apps are an app container plus a database container. Connecting them by hand is painful — on purpose.

---

# By hand: a network and two runs

```bash no-run-button
docker network create todo-net

docker run -d --name mysql --network todo-net \
  -e MYSQL_ROOT_PASSWORD=secret -e MYSQL_DATABASE=todos \
  -v todo-mysql-data:/var/lib/mysql mysql:9.3

docker run -d --name todo --network todo-net -p 3000:3000 \
  -e MYSQL_HOST=mysql -e MYSQL_USER=root -e MYSQL_PASSWORD=secret -e MYSQL_DB=todos \
  todo-app
```

Same network → the app reaches the DB by the name `mysql`. **No** network → `getaddrinfo ENOTFOUND mysql`.

**Fourteen flags across three commands**, where one typo breaks it.

Note: The shared network is doing real work — it's what makes name resolution between containers happen.

---

# Write it down: compose.yaml

```yaml no-run-button
services:
  app:
    image: todo-app
    ports: [ "3000:3000" ]
    environment:
      MYSQL_HOST: mysql
      MYSQL_PASSWORD: secret
    depends_on:
      mysql: { condition: service_healthy }
  mysql:
    image: mysql:9.3
    environment:
      MYSQL_ROOT_PASSWORD: secret
    volumes: [ "todo-mysql-data:/var/lib/mysql" ]
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]

volumes:
  todo-mysql-data:
```

No `network create`, no `--name`, no watching logs to order startup — the **service key** is the DNS name, `depends_on` + `healthcheck` handle ordering.

Note: The network disappears entirely — Compose makes a per-project network and attaches every service.

---

# One command

```bash no-run-button
docker compose up -d      # network + volume + both containers, in order
docker compose down       # remove containers + network (keeps the volume)
```

| By hand | With Compose |
|---|---|
| network create + `--network` everywhere | automatic per-project network |
| `--name mysql` for DNS | the service key `mysql` |
| watch logs, start in order | `depends_on` + `healthcheck` |
| 14 flags in shell history | one file next to your code |

Compose is **declarative**: the file says what should exist; `up` makes it so.

Note: And the file is committable — your whole stack, reviewable and shareable.

---

<!--
layout: title
-->

# Now go do the lab →

build · run · publish · persist · compose — run it for real.

Note: That's the talk. Head to the "Docker Containers 101" lab and run the exact flow yourself. Everything's simulated, so there's nothing to install.
