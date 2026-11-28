# 01 — Tooling (inventory took about 8 min)

| Capability | Available | Used? | Why |
|---|---|---|---|
| Claude Code subagents (Agent tool) | yes | **yes**: 4 workers (Sonnet) plus 1 red-team reviewer | Native, bounded and parallel. No install. Satisfies the "≤4 workers" rule |
| Paradev CLI v2.0.12 (`paradev ws create … --agent`) | yes | no | It spins up whole workspaces with agents. That duplicates the subagents at higher context cost, and an orchestration skill is not needed for 5 bounded tasks |
| Codex / Gemini / OpenCode CLIs (`~/.paradev/bin`) | yes | no | No measurable gain over in-session subagents, and each needs separate auth or quota |
| Paperclip | **not installed** | no | The brief says not to install an orchestration platform when an existing tool suffices |
| ECC | present as a plugin marketplace (`~/.claude/plugins/marketplaces/ecc`, with skills such as `deep-research`, `iterative-retrieval`, `market-research`, `cost-aware-llm-pipeline`, `exa-search`) | no, used as method only | Not in this session's invocable skill list. Their approach (search-first, iterative retrieval, bounded cost) is applied through the worker brief instead |
| WebSearch / Playwright browser | yes | yes | Search, plus rendering the JS-only techfest.org page |
| pdftotext (poppler) | yes | yes | Extracted the PS once and cached it in `spikes/` |
| AWS CLI (`/opt/homebrew/bin/aws`) | yes | read-only checks only | The no-deployment rule applies |
| GitHub MCP | failed to connect (auth header error) | no | `gh` CLI is available if needed |
| Context7 / Vercel MCP | need auth | no | Not needed |
| Exa / Tavily / Firecrawl / Semantic Scholar | not configured | no | No paid APIs. Built-in search is enough |

Rules applied: no installs, no paid APIs, no AWS resource creation, no pushes, and web content treated as untrusted data.
Token accounting: provider usage cannot be measured in this session. Bounds were enforced by capping each worker at about 25 tool calls and about 1,800 words.
