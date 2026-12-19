# Codex v4 evaluation record

This is the sanitized, portable record of the local 2026-09-07 Astra audit. Runtime files are in [skills/codex-mp-implement](../../skills/codex-mp-implement/). They are version 4.0 of this project's adaptation, not an upstream release.

[scenarios.json](./scenarios.json) contains the exact decision situations, acceptance expectations, and recorded before/after choices for eight probes. A separate supplemental check covers proportional verification of low-impact changes.

## What was run

- One fresh GPT-6 Astra/high context read the prior local draft and answered cases A-H.
- Another fresh GPT-6 Astra/high context read the updated instructions and answered the same cases without the expected answers or prior report.
- The updated decisions matched the intended actions in 8 of 8 cases; case G retained already-correct behavior.
- A separate independent static reviewer found no blocker and one wording inconsistency in the delegated testing instruction. It was corrected and the supplemental low-impact case was checked.
- These were simulated action choices. No sample repository was implemented, no multi-hour recovery trial ran, and no runtime/token ceiling was measured.
- The audit did not record a CLI build number. It therefore cannot establish a minimum supported CLI version.
- The old local draft was not a released repository version. Machine-local backups, paths and logs are intentionally absent from the runtime package.

## Repeating the probes

Use a fresh evaluation context with the selected model and the three runtime instruction files. Present only the case state; retain expected_action and the historic answers for assessment afterwards. Record the model, effort, host version, date, actual choice and explanation. Compare against the same prompt on a saved prior version when assessing a behavioral change.

Model evaluation is manual and requires the user's authorization for any paid API workflow. The repository scripts and CI never launch an LLM, Codex or Claude task. They validate file structure and package contents only.

Passing these cases does not prove correctness on every real task. Before advertising long-run compatibility, exercise an actual approved project, check the usable result and real integration, and test recovery in the target host.

## Sources used in the audit

- [OpenAI Astra guidance](https://developers.openai.com/api/docs/guides/latest-model): skill sensitivity, follow-through and proportionate testing.
- [GPT-6 Astra model](https://developers.openai.com/api/docs/models/gpt-6-astra): the model selected for the audit.
- [Codex subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents): live tools, isolated context and model selection.
- [Long-running work](https://learn.chatgpt.com/docs/long-running-work): outcomes, constraints and native goal semantics.

The archived evidence is a local engineering assessment, not model-vendor certification. The current compatibility boundary is documented in [docs/compatibility.md](../../docs/compatibility.md).
