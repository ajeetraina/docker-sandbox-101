# Publish and share your kits

> ⏱️ ~25 min · A kit is just an OCI image. Push it, validate the published
> artifact, and sign it — then a whole team pulls it by name.

Because a kit is an ordinary image, you already know the tools: `docker buildx`
to build and push, a registry to host it, and tags to version it. The only new
pieces are a **conformance check** on the published artifact and **signing** so
consumers can trust it.

Everything is **simulated** — click **Run**.

## 1. Log in to the registry

```bash
docker login
```

> Try the push **before** logging in — it fails with `push access denied`, the
> ordinary registry error. Nothing kit-specific about it.

## 2. Build multi-platform and push

One command builds for both architectures and pushes the manifest list. Push to
**your own** Docker Hub namespace — when you run this for real, replace
`your-dockerhub-username` with your username (or an org you can push to):

```bash
docker buildx build -f ./acme-api/acme-api.yaml --platform linux/amd64,linux/arm64 -t your-dockerhub-username/acme-api:1.0.0 --push ./acme-api
```

> **Versioning rules:** bare versions (`1.0.0`, not `v1.0.0`), keep the YAML
> `version:` in sync, and never move an exact tag once published — consumers pin
> to it.

## 3. Validate the published kit

The build frontend validated the descriptor; `kit-tck` validates what actually
landed in the registry:

```bash
kit-tck validate your-dockerhub-username/acme-api:1.0.0
```

## 4. Sign it (and let consumers enforce the signature)

```bash
sbx kit sign your-dockerhub-username/acme-api:1.0.0
```

Signing is keyless by default: `sbx` opens a browser for an OIDC sign-in
(Sigstore Fulcio + Rekor), and the signing event is recorded in the **public**
transparency log. For a private kit, sign with a key instead
(`sbx kit sign --key cosign.key …`) and check it with `sbx kit verify`.

A consumer then pins trust to your identity and requires signatures:

```bash no-run-button
# on the consumer's machine
sbx settings set kit.trustedSigners '[{"identity":"platform@acme.example.com","issuer":"https://github.com/login/oauth"}]'
sbx settings set kit.requireSignature true
```

## Ways to share, by stage

| Stage | How | Why |
|---|---|---|
| Early collaboration | **Git ref** (`--kit git+https://…#ref=…&dir=…`) | no registry needed; pin to a commit |
| Production | **Published image** (`org/name:1.0.0`) | signed, versioned, pinned by digest |
| A whole environment | **Kit set** (`kind: set`) + **`sbxenv.yaml`** | one reference pulls workload + mixins |

In CI, the pattern is: build + `kit-tck validate` on every pull request, and push
on a version tag (`v1.1.0` → image tags `1.1.0` and `1.1`).

----

**You can now author, configure, publish, and sign kits.** That's 201. In
**301** you take sandboxes off the laptop — into the cloud and the wider Docker
agentic platform. →
