# pstack model configuration. Each role inherits the explicitly selected parent model.
# Parent sessions: Gemini 4 Neon High for writing; GPT-6 Astra (standard, not Fast) for independent review and engineering.
# In Antigravity, omit Model or use inherit: invoke_subagent accepts tiers, not vendor slugs. In Codex, select Astra explicitly.
# defaults: 3
# budget: medium (high)
feature, refactoring: inherit-parent
bug-fix: inherit-parent
perf-issue: inherit-parent
hillclimb: inherit-parent
judgment and prose: inherit-parent
arena runners: inherit-parent
arena cross-judge pool: inherit-parent
swarm workers: inherit-parent
interrogate reviewers: inherit-parent
