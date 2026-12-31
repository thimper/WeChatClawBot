# WeClawBot-ex

[简体中文](./README.zh_CN.md)

Multi-account WeChat channel plugin for OpenClaw. Adds a local web console, QR login management, channel diagnostics, and an operator-friendly workflow.

## Current Status

The current public release supports:

- multiple WeChat accounts connected to one OpenClaw Gateway
- one WeChat account mapped to one OpenClaw agent by default
- a local control console for QR login and channel management
- isolated chat context by default
- auto-triggered channel reload after QR confirmation, with manual restart fallback

Older shared-agent test data is not migrated in this release. Reconnect old accounts if you are upgrading from an earlier private build.

## Console Preview

<img src="./docs/weclawbot-ex-console-preview.png" alt="WeClawBot-ex console preview" width="980" />

## Quick Start

### Prerequisites

- Node.js >= 22
- [OpenClaw](https://docs.openclaw.ai/install) `>= 2026.3.12` installed (`openclaw` CLI available)

### Install

```bash
git clone https://github.com/thimper/WeChatClawBot.git
cd WeChatClawBot
npm ci
npm run build
openclaw plugins install .
```

The plugin is registered in OpenClaw config as `plugins.entries.molthuman-oc-plugin-wx`.

### Naming

For compatibility, the current release uses these runtime identifiers:

- Product / repo name: `WeClawBot-ex`
- Plugin package + plugin entry key: `molthuman-oc-plugin-wx`
- Channel config key: `channels.openclaw-weixin`

This is expected for the current version. A mixed-name log does not mean the wrong repository was installed.

### Run

For the default experience, no extra config is required after install:

```bash
openclaw gateway
```

Then open **http://127.0.0.1:19120/**.

### Configuration Reference

Plugin config lives under `channels.openclaw-weixin` in `openclaw.json`.

| Field | Type | Default | Description |
|---|---|---|---|
| `agentBinding.enabled` | `boolean` | `true` | Enable one-WeChat-one-agent binding |
| `agentBinding.maxAgents` | `number` | `20` | Dedicated agent limit; new users fall back to `main` after the limit |
| `demoService.enabled` | `boolean` | `true` | Start the local Web console |
| `demoService.port` | `number` | `19120` | Console port |
| `demoService.bind` | `string` | `127.0.0.1` | Console bind address |
| `demoService.restartCommand` | `string` | `openclaw gateway restart` | Manual restart command shown in diagnostics |
| `baseUrl` | `string` | `https://ilinkai.weixin.qq.com` | Weixin iLink API endpoint |
| `cdnBaseUrl` | `string` | `https://novac2c.cdn.weixin.qq.com/c2c` | Media CDN endpoint |
| `logUploadUrl` | `string` | `-` | Optional log upload endpoint |

### Use

1. Start your OpenClaw Gateway
2. Open **http://127.0.0.1:19120/**
3. Click **Add WeChat Channel** — scan the QR code with WeChat
4. After scan success, wait a few seconds for auto refresh
5. If the new account still does not come online, run `openclaw gateway restart`
6. Send a message from that WeChat account — the bound AI agent replies

Repeat step 3 for each additional WeChat account.

## FAQ And Architecture

- FAQ: [docs/faq.md](./docs/faq.md)
- Architecture and isolation boundary: [docs/architecture.md](./docs/architecture.md)

## Troubleshooting

- `WARNING: Plugin "... contains dangerous code patterns"` is currently warn-only in OpenClaw. It is a scanner warning, not the install blocker.
- `npm install failed` needs the full npm stderr before the root cause can be confirmed.
- Check `node -v` first. This plugin requires Node.js `>= 22`.
- Check `openclaw --version` next. The current release targets OpenClaw `>= 2026.3.12`.
- After pulling a newer GitHub revision, run `openclaw plugins install .` again. OpenClaw runs the installed copy under `~/.openclaw/extensions`, not your working tree directly.
- If the plugin installs but the console does not open, verify `channels.openclaw-weixin.demoService.enabled=true` and restart Gateway.
- If QR login succeeds but the new account does not receive messages, first wait for auto refresh, then use the manual restart command shown in the diagnostics panel.
- If the QR image does not render as PNG on older runtimes, the console falls back to an SVG data URL automatically; this does not affect the login flow.

## Quality Gate

Run these before opening or merging a change:

```bash
npm run test:unit
npm run test:smoke
npm run test:gate
npm run test:gate:full
```

Current automated coverage focuses on:

- config-triggered channel reload and manual fallback
- account snapshot / isolation diagnostics
- control page render smoke
- local demo service health
- mock QR login flow without real WeChat devices

`test:gate` is the current default closeout gate. `test:gate:full` additionally runs `typecheck`.

## How It Works

```
WeChat A <-> WeClawBot-ex <-> OpenClaw Agent A
WeChat B <-> WeClawBot-ex <-> OpenClaw Agent B
WeChat C <-> WeClawBot-ex <-> OpenClaw Agent C
```

- QR login module supports concurrent multi-session management
- Local web console (`src/service/`) for visual channel management
- Chat context is separated by default for each WeChat account
- Each stable WeChat user is bound to one dedicated OpenClaw agent by default
- Agent workspace is separated by agent id
- Tool/runtime side effects are still shared at the host level

If you are specifically evaluating data isolation, read [docs/architecture.md](./docs/architecture.md). The short version is:

- default mode: one WeChat account -> one dedicated agent
- compatibility fallback: shared `main` agent only when dedicated binding cannot be completed
- future stage: stronger workspace/tool/runtime isolation

## Roadmap

### Stronger Isolation

- [x] One WeChat account -> one OpenClaw agent
- [ ] Explicit tool / runtime side-effect isolation
- [ ] Harder tenant boundary enforcement

### Commercial Distribution

- [ ] Shareable QR codes for external distribution
- [ ] Paid entry points per WeChat channel
- [ ] Plugin-side billing and commercial distribution workflow

## Common Questions

### Is data fully isolated today?

Not fully. One WeChat account now maps to one dedicated OpenClaw agent by default, and the agent workspace is separated by agent id, but tool/runtime side effects are still shared at the host level.

### Is one WeChat account mapped to one agent today?

Yes. That is the default behavior. Shared-agent mode only remains as a compatibility fallback when dedicated binding cannot be completed.

## Release Notes

Full history: [CHANGELOG.md](./CHANGELOG.md).

### 2026.3.23

- Default one-WeChat-one-agent: each WeChat user binds to a dedicated agent by default
- Zero-config startup: `openclaw gateway` is enough for first run; session isolation and agent binding auto-apply
- Re-login keeps the same agent: rescanning the same WeChat account preserves the previous binding
- Configuration reference: README now lists all supported config fields and defaults
- Architecture + FAQ: public docs explain the current isolation boundary
- Automated quality gate: `npm run test:gate` covers binding logic, QR flow, and control-page rendering

## License

MIT — see [LICENSE](./LICENSE).

This project is derived from [`@tencent-weixin/openclaw-weixin`](https://www.npmjs.com/package/@tencent-weixin/openclaw-weixin) (v1.0.2), originally MIT-licensed by Tencent Inc. See [NOTICE](./NOTICE) for the full attribution and a summary of modifications.
