# Add tools and runtimes

> ⏱️ ~20 min · Put a real language runtime — Go — in the box, and see the three
> phases where a kit gets to act.

A tool kit isn't just "copy a binary in". A good runtime kit installs the
toolchain, prepares per-project state (download modules), sets sensible defaults,
and tells the agent how to use it — each at the **right phase**:

```mermaid no-run-button
flowchart LR
  A["🏗️ Image build<br/>Dockerfile installs<br/>the Go toolchain"] --> B["🧰 Sandbox creation<br/>install hooks run once<br/>(go mod download)<br/>lifecycle files written"]
  B --> C["🤖 Runtime<br/>agent starts<br/>install-phase network closes"]
```

The split matters for security: the kit opens `proxy.golang.org` **only during
install**, then closes it before the agent runs. Click **Run** on each block.

## The kit: `go-toolchain`

`go-toolchain/go-toolchain.yaml` declares three capabilities — an `install`/`runtime`
network split, a `lifecycle` install hook + default config file, and
`agent-context`. Its Dockerfile is multi-stage and **verifies the version it
claims**:

```dockerfile no-run-button
FROM debian:trixie-slim AS build
ARG GO_VERSION=1.27.1
RUN curl -fsSL "https://go.dev/dl/go${GO_VERSION}.linux-${TARGETARCH}.tar.gz" \
      | tar -xz -C /out/usr/local; \
    /out/usr/local/go/bin/go version | grep -q "go${GO_VERSION} "   # fail build on a wrong pin
FROM scratch
COPY --from=build /out/ /
ENV PATH="/usr/local/go/bin:${PATH}"
```

And the descriptor pins the claim with `provides: ["go@1.27.1"]` — so two kits
can't silently install conflicting Go versions.

## 1. Build the Go toolchain kit

```bash
docker buildx build -f go-toolchain/go-toolchain.yaml go-toolchain/
```

The build fails if the binary doesn't report the version the kit promises.

## 2. Run an agent that has Go

```bash
sbx run sbx/shell:1.1.0 --name hello-go --kit ./go-toolchain
```

Watch the phases in the output: the install hook runs `go mod download` once
(a no-op here — there's no `go.mod` yet), then you land in a shell with `go` on
`PATH`. Check it:

```bash
go version
```

```bash
ls /usr/share/sandbox/kit/
```

Every kit composed into the box leaves its sources under
`/usr/share/sandbox/kit/<name>` — here the `shell` workload and your
`go-toolchain` mixin.

> `GOTOOLCHAIN=local` and a proxy-only `GOPROXY` mean the agent can't be tricked
> into fetching a different toolchain or a module off some random Git host.

----

**The box now has a runtime that configures itself.** Next: give the agent
reusable *skills* — your team's know-how, packaged. →
