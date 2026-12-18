# Run your first container

> ⏱️ ~20 min · Run a real app, run a second copy, reconfigure it, and look inside
> — all in a simulated terminal. Click **Run** on each block.

Everything in this terminal is **simulated** — nothing runs on your machine. The
commands and output are exactly what you'd see for real, so you build the muscle
memory without installing anything.

## 1. Get the app's image

You'll run a small to-do app. Instead of cloning it, build its image **straight
from a Git repo** — `docker build` can read a repository URL:

```bash terminal-id=host
docker build -t todo-app https://github.com/docker/getting-started-todo-app.git
```

`-t todo-app` **tags** the image with a name. Confirm it's there:

```bash terminal-id=host
docker image ls
```

## 2. Start a container

```bash terminal-id=host
docker run -d --name todo -p 3000:3000 todo-app
```

Three flags do the work:

- **`-d`** runs it *detached* — in the background, printing just the container ID.
- **`--name todo`** gives it a friendly handle so you don't need that ID.
- **`-p 3000:3000`** publishes a port (next section).

Check it's running, then read its logs:

```bash terminal-id=host
docker ps
```

```bash terminal-id=host
docker logs todo
```

## 3. Publish a port

A container has its **own** isolated network — without `-p`, nothing on your
machine can reach it. The flag is `-p HOST:CONTAINER`:

- the **left** number is the port on *your machine*,
- the **right** number is the port *inside the container* (where the app listens).

Because you published `3000:3000`, the app is reachable:

```bash terminal-id=host
curl http://localhost:3000/api/greeting
```

> 🧭 **Quick check.** Host ports must be unique on your machine, but the container
> port just has to match where the app listens. So to run a *second* copy, change
> only the **left** number.

Run a second container from the same image on host port **8080**:

```bash terminal-id=host
docker run -d --name todo-2 -p 8080:3000 todo-app
```

Two containers, one image, two host ports. Each keeps its **own data** — add a
to-do on `3000` and it won't appear on `8080`, because each container has its own
writable layer.

## 4. Look inside a running container

`docker exec` runs a command *inside* a container. Prove the OS inside is its own,
regardless of your host:

```bash terminal-id=host
docker exec todo cat /etc/os-release
```

Debian — even on a macOS or Windows host. The container ships its own userland;
it only *shares the kernel*. (Try `docker exec todo ps aux` or `docker exec todo
hostname` on a real install to see its isolated processes and hostname.)

## 5. Configure the app with an environment variable

You can change how an app starts **without rebuilding** — pass `-e VAR=value`.
This app reads `SQLITE_DB_LOCATION`. Recreate the second copy pointing its database
somewhere else (`docker rm -f todo-2` first, on a real install):

```bash terminal-id=host
docker run -d --name todo-2 -p 8080:3000 -e SQLITE_DB_LOCATION=/tmp/todos/todo.db todo-app
```

Its logs would now read `Using sqlite database at /tmp/todos/todo.db` — same image,
different behavior, no rebuild.

## 6. Stop, start, remove

On a real install: `docker stop todo` halts a container but **keeps its state**
(`docker start todo` brings it back with data intact). `docker rm` **permanently**
deletes the container *and its writable layer* — so recreating it gives you an
empty list. That data loss is the whole subject of the next lesson.

----

**You ran your first containers.** Next: make their data survive a `docker rm`. →
