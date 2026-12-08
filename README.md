<div align="center">

<img src="./assets/hero.svg" width="100%" alt="terminal: whoami, projects, upstat status, now">

[portfolio](https://yagof-dev.netlify.app) &nbsp;·&nbsp; [linkedin](https://www.linkedin.com/in/yagofontanez) &nbsp;·&nbsp; [twitter](https://twitter.com/yagofontanez) &nbsp;·&nbsp; [email](mailto:dev.yagofontanez@gmail.com)

</div>

---

I build software that runs real operations: a CRM for trucking companies, a
robot that test-buys from online stores, a desktop workspace for AI agents, a way to reach my own
machines from my phone. Most of it is TypeScript and Go, with Rust and C#
when the desktop asks for it.

---

## `~/projects`

### ▸ [DotPilot](https://dotpilot.online)

CRM for US carriers and trucking companies. Most of the work is in permits:
the rules for oversize and overweight loads change from state to state, and
keeping a fleet compliant means tracking all of them at once. DotPilot does
that next to the rest of the operation.

```
  permits      state-by-state rules and requirements
  loads        kanban board, integrated with the pipeline
  drivers      records and document control
  reports      ai-generated, per driver, per load, per period
```

<sub>`react` `node` `postgres` `whatsapp api`</sub>

### ▸ [UpStat](https://upstat.online)

A robot that tries to buy from your store every few minutes. It walks the
real journey (home, product, cart, checkout) on Shopify stores and on
infoproduct checkouts like Hotmart, Kiwify and Eduzz, and stops at the
payment screen, so no order is ever placed. When the purchase breaks you get
a WhatsApp alert with the step that failed, a screenshot of the page and an
estimate of the sales you're losing.

Uptime tools only check that the site answers. A store can be up and still
sell nothing: a broken button, a product marked sold out by mistake, an offer
switched off. UpStat tests the purchase itself.

<sub>`typescript` `node` `react` `postgres` `playwright` `whatsapp api`</sub>

### ▸ [PolyFlow](https://polyflow.online)

A desktop canvas for AI coding agents. Each card is a real terminal running
Claude Code, Codex, OpenCode or a plain shell; you drag links between them
and PolyFlow passes context along those links, so one agent writes, another
reviews and another tests.

```
  canvas       move, resize, zoom; workspaces keep processes alive
  flows        writer → reviewer → tester, reviewers only see the diff
  browser      a live headless chrome card the agents drive via playwright
  git          ai splits pending changes into commits, you confirm
  reports      time, tokens and plan usage at the end of every flow
```

<sub>`tauri` `rust` `react` `typescript` `xterm.js`</sub>

### ▸ [ssh-login](https://devstudy.tech)

Reach your own computers from your phone. Browse folders and open a terminal
(zsh, PowerShell, Claude Code, Codex) inside the folder you picked, from a
PWA, over Tailscale.

```
  phone / laptop  ──── tailscale (wireguard) ────  agent on your computer
    file explorer         https + websocket          ├─ filesystem api
    terminal                                         ├─ pty sessions
    claude chat                                      └─ zsh / pwsh / claude
```

Sessions live on the computer, so you can close the app and reattach later
from another device. Claude Code gets its own chat mode built for phones:
tool calls as cards, edits as diffs, and permission prompts as
Allow / Deny buttons.

<sub>`go` `react` `vite` `pwa` `tailscale`</sub>

---

## `~/stack`

```
  languages   typescript · go · rust · c# · java · php · dart
  frontend    react · next · blazor · vite
  desktop     tauri · .net · wpf · winforms · electron
  mobile      react native · flutter
  backend     node · go · .net · fastapi · laravel · spring boot
  data        postgresql · sql server · supabase
  infra       docker · render · netlify · tailscale
  glue        n8n · make · resend · asaas · pix
```

---

## `~/open-source`

| package          | registry | what it does              |
| ---------------- | -------- | ------------------------- |
| `upstat-sdk`     | npm      | TypeScript SDK for UpStat |
| `upstat-mcp`     | npm      | MCP server for Claude     |
| `upstat-cli`     | go       | single-binary CLI         |
| `upstat-flutter` | pub.dev  | Flutter SDK               |

They come from UpStat's first life as a developer monitoring tool. The MCP
server is the one worth reading if you want to see a service wired into
Claude.

---

## `~/stats`

<img src="./assets/stats.svg" width="100%" alt="contributions in the last year, streaks and top languages">

---

## `~/ping`

Email is the fastest way to reach me: **[dev.yagofontanez@gmail.com](mailto:dev.yagofontanez@gmail.com)**
