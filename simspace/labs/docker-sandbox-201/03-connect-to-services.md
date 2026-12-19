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
sbx run sbx/shell:1.1.0 --name acme-auth --kit ./acme-api
```

> Curious what happens with no secret? Run step 2 **before** step 1 — the sandbox
> isn't created at all, because the kit needs the `acme-deploy` credential and
> nothing is stored for it yet. The error tells you the exact command to fix it.

Read the proof in the output: `printenv` shows `proxy-managed` (not the token), a
`GET` returns `200` (the proxy injected the real key), and a `POST` returns `403`
(the policy allows `GET`/`HEAD` on `/v1/**` only). Used, never read; and scoped
to exactly what it should do.

----

**The agent can act on your behalf without holding your keys.** Next: make one
kit serve many projects with **arguments**. →
