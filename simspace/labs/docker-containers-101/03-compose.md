# Run a multi-container app with Compose

> ⏱️ ~25 min · Wire an app to a database by hand — feel how many flags it takes —
> then describe the whole thing in one file and run it with one command.

Real apps are more than one container. You run the **app** in one and its
**database** in another, so each can be upgraded, restarted, and scaled on its own.
To connect them you need three things: a shared **network**, name resolution (reach
the DB by name), and a **volume** so the DB's data survives.

First, the hard way.

## 1. Connect them by hand

Create a user-defined network. Containers on the same network can reach each other
**by name**:

```bash terminal-id=host
docker network create todo-net
```

Start MySQL on that network, with a volume for its data:

```bash terminal-id=host
docker run -d --name mysql --network todo-net -e MYSQL_ROOT_PASSWORD=secret -e MYSQL_DATABASE=todos -v todo-mysql-data:/var/lib/mysql mysql:9.3
```

Start the app on the **same** network. It finds the database at the hostname
`mysql` — the container's name becomes its DNS name:

```bash terminal-id=host
docker run -d --name todo --network todo-net -p 3000:3000 -e MYSQL_HOST=mysql -e MYSQL_USER=root -e MYSQL_PASSWORD=secret -e MYSQL_DB=todos todo-app
```

Watch it connect:

```bash terminal-id=host
docker logs todo
```

`Connected!` — the app reached MySQL by name over the network.

### What happens without the network

The name `mysql` only resolves **on `todo-net`**. Start the app with no
`--network` and it can't find the database:

```bash terminal-id=host
docker run -d --name todo-broken -e MYSQL_HOST=mysql -e MYSQL_USER=root -e MYSQL_PASSWORD=secret -e MYSQL_DB=todos todo-app
```

```bash terminal-id=host
docker logs todo-broken
```

`getaddrinfo ENOTFOUND mysql` — no shared network, no name resolution. That shared
network is doing real work.

> That was **fourteen flags across three commands**, where a single typo in a
> password or a name breaks the connection. Now write it down once.

## 2. Write it down in compose.yaml

A `compose.yaml` **describes** the same stack declaratively:

```yaml no-run-button
services:
  app:
    image: todo-app
    ports:
      - 3000:3000
    environment:
      MYSQL_HOST: mysql
      MYSQL_USER: root
      MYSQL_PASSWORD: secret
      MYSQL_DB: todos
    depends_on:
      mysql:
        condition: service_healthy

  mysql:
    image: mysql:9.3
    environment:
      MYSQL_ROOT_PASSWORD: secret
      MYSQL_DATABASE: todos
    volumes:
      - todo-mysql-data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  todo-mysql-data:
```

Notice what **disappeared**:

- No `docker network create` — Compose makes a network for the project and attaches
  every service. The file never mentions one.
- No `--name mysql` — the **service key** `mysql` names the container *and* becomes
  its DNS name.
- No watching logs to start things in order — `depends_on` + the `healthcheck` make
  `app` wait until `mysql` is actually ready.

## 3. Start it with one command

```bash terminal-id=host
docker compose up -d
```

One command created the network, the volume, and both containers — in the right
order. Inspect and test it:

```bash terminal-id=host
docker compose ps
```

```bash terminal-id=host
docker compose logs app
```

## 4. Tear it down — and bring it back

```bash terminal-id=host
docker compose down
```

That removes the containers and the network but **keeps the named volume** — so
`docker compose up -d` again brings your data back. To remove the data too:

```bash terminal-id=host
docker compose down --volumes
```

## What Compose did for you

| By hand | With Compose |
|---|---|
| `docker network create` + `--network` on every run | automatic per-project network |
| `--name mysql` for DNS | the service key `mysql` |
| watch logs, start in order | `depends_on` + `healthcheck` |
| 14 flags in your shell history | one `compose.yaml` next to your code |
| multi-step teardown | `docker compose down` |

Compose is **declarative**: the file describes what should exist, and `docker
compose up` makes it so.

----

## 🎉 You finished Docker Containers 101

You can now:

- explain **container**, **image**, and **registry**, and read an image name;
- `build` and `run` a container, publish a **port**, and look inside with `exec`;
- keep data with a **named volume** or a **bind mount**, and lock it `:ro`;
- run a multi-container app by hand, then capture it in a **`compose.yaml`** and
  run it with `docker compose up`.

Next stop: the **Docker Sandboxes** path — give an AI agent a box to work in. See
the other cards on the landing page.
