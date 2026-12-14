# Vastu

[![CI](https://github.com/firstprateek/vastu/actions/workflows/ci.yml/badge.svg)](https://github.com/firstprateek/vastu/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@firstprateek/vastu)](https://www.npmjs.com/package/@firstprateek/vastu)
[![License: ISC](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE)

**A Lit web-component design system built so AI agents can use it and verify their own work.** Every component promise lives once in a machine-readable `custom-elements.json` manifest; docs, generated contract tests, an MCP server, `llms.txt`, and a markup validator are all derived from it.

**Status:** `v1.1.0` published on npm across 4 packages · 11 components (`va-button`, `va-checkbox`, `va-switch`, `va-text-field`, `va-tabs`, `va-dialog`, `va-menu`, `va-toast`, `va-navbar`, `va-poll`, `va-bar-chart`) · 2 brands (`vastu`, `lekha`) × 3 modes (`light`, `dark`, `high-contrast`) · 37 system tokens · Lit is the only runtime dependency.

**[Live docs & examples](https://firstprateek.github.io/vastu/)** · **[npm (`@firstprateek/vastu`)](https://www.npmjs.com/package/@firstprateek/vastu)** · **[Design doc](docs/design.md)** · **[Agent eval findings](tests/eval/FINDINGS.md)**

---

## In 60 seconds

![Vastu components in Vastu and Lekha brands across light, dark and high-contrast modes](docs/images/brands-and-modes.png)

An agent asked to build UI with Vastu can look up components and tokens via `@firstprateek/vastu-mcp` (or `llms-full.txt`) and validate its own HTML with `@firstprateek/vastu-lint` before finishing. In a 12-page headless Claude Code eval (`claude-opus-5-5`, effort `high`; [full report](tests/eval/FINDINGS.md)), Run 1 exposed **3 real defects** that the 1,000+ component tests of the time had missed (`llms-full.txt` omitted design tokens, `va-checkbox` leaked its `description` slot into its accessible name, and disabled `va-text-field` faded help text to `2.2:1` contrast).

| Eval run | Setup | Pass rate | Fails on | Avg turns | Avg API-equiv cost |
| --- | --- | --- | --- | --- | --- |
| [Run 1 (before fixes)](tests/eval/results/2026-11-15-run1-before-fixes/report.md) | `docs` (`llms-full.txt`) | 2 / 12 | tokens (10), task (1), axe (1) | 4.7 | $0.09 |
| | `mcp` (`vastu-mcp`) | 10 / 12 | task (2) | 11.4 | $0.18 |
| [Run 2 (after fixes)](tests/eval/results/2026-11-15-run2/report.md) | `docs` (`llms-full.txt`) | **12 / 12** | — | 3.7 | $0.09 |
| | `mcp` (`vastu-mcp`) | **12 / 12** | — | 11.8 | $0.18 |

| Manifest-generated docs (`Tabs`) | Page built by Claude Code (`mcp` Run 2) |
| --- | --- |
| ![Vastu docs page](docs/images/docs-component.png) | ![Eval settings page](docs/images/eval-page.png) |

What the eval says, in short: **with complete docs, Opus 5.5 didn't need the MCP server** for these tasks (run 2: both setups 12 / 12, and the docs setup used a third of the turns at half the cost). Run 1's gap measured missing docs, not the value of tools. The tools earn their place by covering what docs leave out: `get_tokens` made the `mcp` agent immune to the token gap, and it ran `validate_markup` on every page before finishing. The page on the right is [the `settings-tabs` page](tests/eval/results/2026-11-15-run2/site/runs/settings-tabs/mcp/1/index.html) the `mcp` agent wrote, unedited.

---

## How one manifest drives everything

```mermaid
flowchart LR
  Src["Component TS + JSDoc"] --> Manifest["custom-elements.json"]
  Tokens["DTCG Token JSON"] --> TokenOut["CSS · JSON · TS tokens"]
  Manifest --> Docs["Astro Docs Site"]
  Manifest --> Contract["Generated Contract Tests"]
  Manifest --> MCP["@firstprateek/vastu-mcp"]
  Manifest --> LLMs["llms.txt & llms-full.txt"]
  Manifest --> Lint["@firstprateek/vastu-lint"]
  TokenOut --> Docs
  TokenOut --> MCP
  TokenOut --> Lint
```

---

## Try it

```bash
npm install @firstprateek/vastu @firstprateek/vastu-tokens
```

```js
import '@firstprateek/vastu-tokens/vastu.css'; // or lekha.css
import '@firstprateek/vastu/all';              // or '@firstprateek/vastu/button'
```

```html
<va-button commandfor="confirm" command="--show">Delete project</va-button>
<va-dialog id="confirm" heading="Delete this project?">
  <p>This can't be undone.</p>
  <va-button slot="footer" variant="secondary" commandfor="confirm" command="--close">Cancel</va-button>
  <va-button slot="footer" variant="danger">Delete</va-button>
</va-dialog>
```

No script needed: `commandfor`/`command` work like the native Invoker Commands API, so the page passes a strict CSP. Set `data-va-mode="light|dark|high-contrast"` and `data-va-brand="lekha"` on any ancestor to switch theme.

**For AI agents & CI:**

```bash
# Claude Code MCP setup
claude mcp add vastu -- npx -y @firstprateek/vastu-mcp

# CLI markup validator
npx @firstprateek/vastu-lint page.html
```

```json
{
  "mcpServers": {
    "vastu": { "command": "npx", "args": ["-y", "@firstprateek/vastu-mcp"] }
  }
}
```

---

## Verification, eval limits & design trade-offs

Every change runs **1,863 automated checks** (`123` Vitest unit tests + `476 × 3` cross-browser Playwright tests in Chromium, Firefox, and WebKit + `312` visual regression snapshots):

| Check | What it proves |
| --- | --- |
| Contract tests (generated from `custom-elements.json`) | Every documented attribute, property, event, slot, part, CSS custom property, and keyboard row works; any undocumented public API fails CI |
| Behaviour + a11y (`476` tests × `3` engines) | Forms/`ElementInternals`, focus return, ARIA roles/names, dev warnings, and `axe-core` WCAG 2.2 AA across both brands and all 3 modes |
| Strict CSP + Trusted Types | Every browser test runs under strict CSP with Trusted Types; any violation fails the test |
| Visual regression (`312` snapshots) | Every example × 2 brands × 3 modes × 390 px and 1280 px widths |
| Unit & token checks (`123` Vitest tests) | `72` token-contrast pairs (WCAG AA), `30` `vastu-lint` rules, `18` `vastu-mcp` tool tests, `3` `llms.txt` checks |
| Size budgets (`pnpm size`) | `1.29` to `2.39 kB` per component on top of Lit (budget `3 kB`); all 11 on top of Lit `12.01 kB` (budget `14 kB`); all 11 with Lit `17.75 kB` (budget `20 kB`), min+brotli |
| ESLint security rules | Bans `innerHTML`, `unsafeHTML`, `unsafeStatic`, and `eval` in components |

- **Eval method:** Claude Code runs headless (`claude -p`) in an empty folder with only Read, Write and Edit (plus the MCP server in the `mcp` setup) and no access to the machine's own Claude Code setup. Each page is scored in Chromium under the same strict CSP: no console or CSP errors, `vastu-lint` clean, axe clean, no hard-coded colours or made-up tokens, and the task's own Playwright checks on roles, names and behaviour. Every run 1 failure was read by hand ([method](tests/eval/README.md)).
- **Eval limits:** one run per task and setup, one model (Opus 5.5), and all 12 single-page tasks are at the ceiling in run 2, so small differences are noise. Next: multi-step flows, Sonnet and Haiku, and 3+ repeats per setup ([`FINDINGS.md`](tests/eval/FINDINGS.md)).
- **Design decisions ([`docs/design.md`](docs/design.md)):** native names and events copied from HTML, with form controls on `ElementInternals`, so knowing one component predicts the next; `command`/`commandfor` invokers so examples need no script under a strict CSP; a small `cssom()` directive instead of Lit's `styleMap`, which writes a `style` attribute the CSP blocks; components never fetch (the poll fires `va-select` and the app sends the vote), which keeps auth and `connect-src` in the app; dev-only warnings with the exact fix, dropped from the production build through conditional `exports`; three token tiers (reference → system → component), so a new brand never touches component code.
- **Trade-offs:** the manifest is the single source, so the JSDoc carries required tags and the build fails without them; CI fails if the committed manifest differs from a fresh build. Visual baselines come only from CI's Linux Playwright image, so local screenshots can't update them.

## Repository & Development

```text
packages/tokens   @firstprateek/vastu-tokens — DTCG tokens -> CSS, JSON, TS
packages/vastu    @firstprateek/vastu — 11 Lit components, manifest plugin, dev/prod builds
packages/lint     @firstprateek/vastu-lint — HTML/ARIA/token validator (library + CLI)
packages/mcp      @firstprateek/vastu-mcp — MCP server (list/find/get_component, get_tokens, validate_markup)
apps/docs         Astro docs site generated from custom-elements.json
tests/            CSP harness, generated contract, behaviour, a11y, security, visual, eval
```

```bash
pnpm install && pnpm build && pnpm check
pnpm --filter vastu-docs dev
```

## License

ISC
