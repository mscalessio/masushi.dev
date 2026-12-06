---
title: "The Claude Code ecosystem has a harness engineering problem"
description: "OpenAI published \"Harness Engineering\". Most Claude Code setups have none of that scaffolding, so I built a skill that generates it."
pubDate: 2026-03-13T14:34:07Z
tags:
  - ai
  - agents
  - softwareengineering
heroImage: ./hero.png
heroAlt: "Risograph illustration: a sealed black box inside a thin frame with ruler ticks on all four sides."
canonical: https://masushi.dev/blog/the-claude-code-ecosystem-has-a-harness-engineering-problem
draft: false
---

OpenAI published "Harness Engineering" — how they shipped a million-line product with zero manually-written code. The most interesting part wasn't the AI writing code. It was everything they built around the AI to make it effective.

Their approach boiled down to a few principles:

- `AGENTS.md` is a table of contents (~100 lines), not an encyclopedia
- A structured `docs/` directory is the real knowledge base
- Architecture boundaries are enforced mechanically, not with comments
- Quality scores, core beliefs, and tech debt are versioned artifacts
- If a rule matters, it's a CI check — not prose someone hopes the agent reads

Now look at most Claude Code setups today.

A 200-line `CLAUDE.md` with conventions, commands, directory trees, and migration notes all crammed in one file. No enforcement scripts. No quality scoring. No progressive disclosure. The more you write in `CLAUDE.md`, the less useful it becomes — context is a scarce resource, and a giant instruction file crowds out the actual task.

This is the gap. Claude Code has great tools — hooks, custom commands, skills, sub-`CLAUDE.md` files. But most teams aren't using them to build the scaffolding that makes agents truly effective at scale.

So I built a Claude Code skill to fix this. One command analyzes your codebase and scaffolds the full harness:

- Lean `CLAUDE.md` restructured as a table of contents (~100 lines)
- `ARCHITECTURE.md` generated from your actual code — domains, layers, dependency rules, data flows
- Structured `docs/` knowledge base — design docs, execution plans, product specs, quality scores, core beliefs, enforcement rules
- 6 enforcement scripts — dependency direction validation, file size limits, structured logging, doc freshness, naming conventions — all with agent-friendly error messages that tell Claude exactly how to fix violations
- 7 custom Claude Code commands — `/doc-garden`, `/quality-check`, `/arch-check`, `/plan-create`, `/plan-complete`, `/debt-log`, `/harness-check`
- CI workflow running all enforcement on every PR
- `.harness.json` configuration file for layer definitions and thresholds

I benchmarked it against a real-world TypeScript codebase across 3 different prompts:

- With the skill: 100% assertion pass rate (27/27)
- Without it: 37% (10/27)

The interesting thing is where the baseline fails. Claude without the skill does fine on the basics — it'll create a lean `CLAUDE.md` and some custom commands. But it consistently misses the enforcement scripts, quality scores, core beliefs, and the full knowledge base hierarchy. The completeness is what matters, and that's exactly what the skill provides.

The whole thing is open source:

[github.com/mscalessio/harness-init](https://github.com/mscalessio/harness-init)

Install:

```bash
claude skills install mscalessio/harness-init
```

Then just say:

```plaintext
Initialize harness engineering
```

It works with any tech stack. One-time setup — the value compounds as agents rely on the harness for context.
