# Give the agent tools with MCP

> ⏱️ ~12 min · One standard way to plug an agent into external tools — and the
> gateway that keeps it safe.

An agent is far more useful when it can call tools: query an API, read a
database, list CVEs for an image. **MCP** (the Model Context Protocol) is the
standard way to expose those tools, and Docker's **MCP Gateway** is what makes it
safe inside a sandbox — it runs each MCP server as an isolated container,
injects any credentials, and controls access.

```mermaid no-run-button
flowchart LR
  AGENT["🤖 agent<br/>(codex / claude)"] --> GW["🔌 MCP Gateway<br/>isolate · inject creds · route"]
  GW --> S1["🛠️ DHI MCP server<br/>dhi.io/mcp"]
  GW --> S2["🛠️ GitHub MCP server"]
  GW --> S3["🛠️ 300+ more<br/>(MCP Catalog)"]
```

The demo wires the hosted **DHI MCP server** into Codex so it can list hardened
repositories and image CVEs. Everything is **simulated** — click **Run**.

## 1. Register an MCP server with the agent

```bash
sbx --cloud exec codex-dhi-demo codex mcp add dhi --url https://dhi.io/mcp
```

> `sbx --cloud exec <name> <cmd>` runs a command *inside* the cloud sandbox — the
> same way `launch.sh` deploys the `AGENTS.md` steering file and registers this
> server. The registration lands in the agent's config, so a **new** session
> picks up the tools.

## 2. Confirm the registration

```bash
sbx --cloud exec codex-dhi-demo codex mcp list
```

Now, inside a fresh Codex session, `/mcp` lists tools like
`dhi_list_repositories` and `dhi_get_image_cves`. The agent reaches them through
the gateway — never directly, and never holding the credentials the gateway
injects.

> In 201 you did this *declaratively*: the DHI mixin's `lifecycle` capability runs
> `codex mcp add …` as a startup hook, so the kit wires the tool in with no manual
> `exec`. Same result — imperative here, kit-driven there.

----

**The agent has tools, safely brokered.** Next: stop doing all this by hand —
declare it once. →
