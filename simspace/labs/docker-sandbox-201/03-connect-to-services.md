# Connect to services without exposing credentials

> ⏱️ ~20 min · Let the agent call your internal API — using your token, without
> ever being able to read it.

Two concerns, two capabilities, and you need **both**:

- `network-policy@2` — *egress*: which hosts, methods, and paths the agent may reach.
- `credential@1` — *auth*: which secret the **proxy** injects, and where.

The real token stays on the host. The sandbox sees only a placeholder; the proxy
swaps in the real value on matching outbound requests:

```mermaid no-run-button
flowchart LR
  subgraph HOST["🖥️ Host"]
    KC["🔑 keychain<br/>acme-deploy = real token"]
  end
  subgraph BOX["📦 Sandbox"]
    AGENT["🤖 agent<br/>ACME_API_TOKEN = 'proxy-managed'"]
  end
  PROXY["🚪 proxy<br/>network-policy@2 + credential@1"]
  API["🌐 api.acme.example.com/v1/**<br/>GET, HEAD only"]

  AGENT -->|"Authorization: Bearer proxy-managed"| PROXY
  KC -. "real token swapped in here" .-> PROXY
  PROXY -->|"GET → 200"| API
  PROXY -.->|"POST → 403"| API
```

Everything is **simulated** — click **Run**.

## The kit: `acme-api`

`acme-api/acme-api.yaml` pairs a tightly-scoped egress rule with a proxy-managed
credential:

```yaml no-run-button
capabilities:
  - type: com.docker.sandbox/network-policy@2
    config:
      runtime:
        allow:
          - hosts: [api.acme.example.com]
            methods: [GET, HEAD]
            paths: [/v1/**]
  - type: com.docker.sandbox/credential@1
    description: Acme deploy API token
    config:
      service: acme-deploy
      phase: runtime
      apiKey:
        name: ACME_API_TOKEN
        proxyManaged: true
        inject:
          - domain: api.acme.example.com
            header: Authorization
            format: "Bearer %s"
```

## 1. Store the service token on the host

The kit names the *service*; **you** supply the value, once, into your keychain:

```bash
sbx secret set acme-deploy
```

## 2. Run with the credential kit and call the API

```bash
sbx run sbx/shell:1.1.0 --name acme-auth --kit ./acme-api --kit-arg team=payments
```

> The workspace copy of `acme-api` also declares a required `team` argument —
> you'll meet kit arguments in the next lesson — so pass one with `--kit-arg`.
> Run interactively, `sbx` asks you to approve a **binding** that lets the proxy
> present `acme-deploy` to `api.acme.example.com`; say yes.

You're now in a shell inside the box. First, what does the agent actually hold?

```bash
printenv ACME_API_TOKEN
```

`proxy-managed` — a placeholder, never the token. Now a read, then a write:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://api.acme.example.com/v1/deployments
```

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -X POST https://api.acme.example.com/v1/deployments/x/rollback
```

The `POST` gets **`403`** from the proxy: the policy allows `GET`/`HEAD` on
`/v1/**` only. The `GET` is let through — you'll see `502` because
`api.acme.example.com` is a placeholder with no server behind it; point the kit
at a real API and the same request succeeds with the injected key. Used, never
read; and scoped to exactly what it should do.

----

**The agent can act on your behalf without holding your keys.** Next: make one
kit serve many projects with **arguments**. →
