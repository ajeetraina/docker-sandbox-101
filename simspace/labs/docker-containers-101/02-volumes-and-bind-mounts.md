# Keep data with volumes and bind mounts

> ⏱️ ~20 min · A container's writable layer dies with the container. Here's how to
> keep data that matters.

A container starts from a read-only image and gets one thin **writable layer** on
top. Remove the container and that layer — and everything the app wrote — goes
with it:

```bash no-run-button
docker run -d -p 3000:3000 --name todo todo-app
# add a to-do, then...
docker rm -f todo
docker run -d -p 3000:3000 --name todo todo-app
curl http://localhost:3000/api/items      # → []  the data is gone
```

To keep data, store it **outside** the container. Two ways: a **named volume** or
a **bind mount**.

## 1. Keep the data in a named volume

A **volume** is storage Docker manages for you. Mount one with `-v NAME:PATH` —
the app writes to `PATH` inside the container, the bytes live in the volume:

```bash terminal-id=host
docker run -d -p 3000:3000 --name todo -v todo-data:/etc/todos todo-app
```

Now the data outlives the container. Destroy and recreate it with the **same
volume** and the to-dos come back — same items, same IDs.

A volume is a first-class Docker object. List and inspect it:

```bash terminal-id=host
docker volume ls
```

```bash terminal-id=host
docker volume inspect todo-data
```

The `Mountpoint` lives in Docker's own storage area (inside the Linux VM on Docker
Desktop) — not a path you edit by hand. Docker also **protects it**: `docker
volume rm todo-data` fails while a container is using it.

> 💡 **`-v` vs `--mount`.** The same mount, spelled out:
> `--mount type=volume,src=todo-data,dst=/etc/todos`. `-v` is terser; `--mount` is
> explicit and self-documenting. They do the same thing:

```bash terminal-id=host
docker run -d -p 3000:3000 --name todo --mount type=volume,src=todo-data,dst=/etc/todos todo-app
```

## 2. Share a directory with a bind mount

A **bind mount** maps a folder *on your machine* into the container. The tell is
the source: a path (starting with `/` or `$(pwd)/…`) is a bind mount; a bare name
is a volume.

Make the directory first, then mount it:

```bash terminal-id=host
mkdir data
```

```bash terminal-id=host
docker run -d -p 3000:3000 --name todo -v "$(pwd)/data:/etc/todos" todo-app
```

Now both sides see the same files, live. The app's database file appears on your
host, and a file you create on the host appears inside the container:

```bash terminal-id=host
ls data
```

> ⚠️ With `-v`, a missing source directory is auto-created but owned by `root` on
> Linux — awkward to edit later. `--mount` refuses to start instead, which is often
> what you want. Create the directory yourself to avoid the surprise.

## 3. Make a mount read-only

Append `:ro` and the container can **read** the files but not **write** them —
good for config, certs, or source you serve but don't want the app to change:

```bash terminal-id=host
docker run -d -p 3000:3000 --name todo -v "$(pwd)/data:/etc/todos:ro" todo-app
```

A write now fails inside the container (`SQLITE_READONLY: attempt to write a
readonly database`). Reads still work. `:ro` applies to volumes and bind mounts
alike — just don't use it for a database the app needs to write.

## 4. Which one? Who owns the data?

| | **Named volume** | **Bind mount** |
|---|---|---|
| **Lives in** | Docker's storage area | a host directory you choose |
| **Managed by** | Docker (`docker volume …`) | you |
| **Best for** | app-owned data: databases, caches | your files: source code, config |

> **The rule:** *if the application owns the data, use a volume; if you own the
> files and want to edit them on your machine, use a bind mount.*

When you're done, clean up the volume (after removing any container using it):

```bash terminal-id=host
docker volume rm todo-data
```

----

**Your data now outlives your containers.** Next: run an app *and* its database
together — with one command. →
