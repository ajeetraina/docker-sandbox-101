# What changes in the cloud

> ⏱️ ~5 min · Slides: 301, steps 10 and 11. The YAML is the same. Some lines work
> differently.

This is the `my-playwright` kit you read in 201. A copy is in the `project` folder:

```yaml no-run-button
 1  # syntax=docker/sandbox-kit:3
 2  schemaVersion: "3"
 3  kind: mixin
 4  displayName: My Playwright
 5  description: Gives the agent a browser for testing web pages
 6  version: "1.0.0"
 7  provides: ["playwright@1.61.1"]
 8
 9  args:
10    site:
11      required: true
12      pattern: '^[a-z0-9][a-z0-9.-]*$'
13      description: The website the agent may test
14    screen:
15      default: desktop
16      enum: [desktop, mobile]
17      description: Screen size for screenshots
18      env: SCREEN
19
20  capabilities:
21    - type: com.docker.sandbox/network-policy@2
22      config:
23        install:
24          allow:
25            - deb.debian.org
26            - dhi.io
27            - download.docker.com
28            - cli.github.com
29        runtime:
30          allow:
31            - ${{ kit.args.site }}
32            - hosts: [reports.example.com]
33              methods: [POST]
34              paths: [/v1/reports]
35
36    - type: com.docker.sandbox/lifecycle@1
37      config:
38        install:
39          - command: |
40              set -eu
41              apt-get update
42              command -v node || apt-get install -y nodejs-24
43              playwright install-deps chromium
44            user: "0"
45            env: [HTTP_PROXY, HTTPS_PROXY]
46            description: Install what Chromium needs
47        files:
48          - path: /home/agent/.web-test/settings.json
49            overwrite: false
50            description: Settings for the test scripts
51            content: |
52              {"site": "https://${{ kit.args.site }}",
53               "screen": "${{ kit.args.screen }}"}
54
55    - type: com.docker.sandbox/credential@1
56      optional: true
57      description: Token for sending test reports
58      config:
59        service: test-reports
60        phase: runtime
61        apiKey:
62          name: REPORT_TOKEN
63          proxyManaged: true
64          inject:
65            - domain: reports.example.com
66              header: Authorization
67              format: "Bearer %s"
68
69    - type: com.docker.sandbox/agent-skill@1
70      optional: true
71      name: Take a screenshot
72      config:
73        path: /usr/share/my-playwright/take-screenshot
74
75    - type: com.docker.sandbox/agent-context@1
76      config:
77        contentFile: ./context.md
```

| In our Playwright kit | On your machine | In the cloud |
|---|---|---|
| site rule (line 31) | Works | Works |
| methods and paths (33 to 34) | Works | Not checked. The whole host is open. |
| setup sites (24 to 28) | Close after setup | Stay open |
| install hook (39 to 46) | Works | Works |
| settings file (47 to 53) | Works | Works |
| report token (55 to 67) | Works | Works |
| screenshot skill (69 to 73) | Works | Not supported, so it is skipped |
| agent context (75 to 77) | Works | Works |

Source: [kit capability support](https://docs.docker.com/sandboxes/kits/author/capabilities/).

## The one to remember

In 201 the agent could only `POST` to `/v1/reports`. In the cloud, the method and the path
are not checked, so the kit does not stop other requests to that host. For cloud work:

- use a token that can only send reports, so the service itself says no to the rest;
- put sites you never want in a `deny` rule, because deny works in both places;
- do not count on the setup phase to close a site.

## Why the skill is optional

| Lines | Part | What it does |
|---|---|---|
| 69 | `agent-skill` | The cloud cannot use skills from a kit yet. |
| 70 | `optional` | Use it if you can, or go on without it. Without this line, creation would fail. |
| 71 to 73 | the skill | Still works on your own machine. |
| 75 to 77 | `agent-context` | Works in both places, so the agent still knows about Playwright. |

If a kit needs something the cloud does not have, the sandbox is not created.
`optional: true` means: use it if you can, or go on without it. The report token on line 56
is optional too, so the sandbox starts even if the token is not in the cloud.

----

**You know what to check.** Next: join your kits into one. →
