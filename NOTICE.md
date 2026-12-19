# Attributions

This project is a derivative work built on two MIT-licensed projects.

## mattpocock/skills

- Upstream: https://github.com/mattpocock/skills
- Copyright (c) 2026 Matt Pocock
- License: MIT
- Author's writing: https://www.aihero.dev/

Matt Pocock's work informs our spec and ticket workflow, domain glossary,
tracer-bullet implementation, tests through public interfaces, focused
diagnosis and separate reviews of requirements and code quality.
The original orchestration drew on v1.1.0. In December 2026 we incorporated
selected changes through v1.3.2 and commit
6634aff3416b6cd9cc6ac825ab68349096ff35eb of mattpocock/skills.

## codex-mp-implement local adaptation

- Maintainer: skywalkercyt
- Copyright (c) 2026 skywalkercyt
- License: MIT

The independent `skills/codex-mp-implement` entry builds on Matt Pocock's
engineering methodology. The 4.0 adaptation drew on v1.2.x and a local
September 2026 audit informed by official OpenAI Astra guidance. Version 4.1
incorporated the December upstream changes. Version 4.2 clarifies direct
requirements and recovery after a handoff. These versions are local to
this project. Users can install this entry without other skills.

## superpowers

- Upstream: https://github.com/obra/superpowers
- Copyright (c) 2025 Jesse Vincent
- License: MIT

The skills under `skills/using-git-worktrees`,
`skills/verification-before-completion`, `skills/requesting-code-review`,
`skills/receiving-code-review`, and `skills/subagent-driven-development` are
adapted from Superpowers v5.1.0: the disciplines originate there, and each file
has been rewritten from scratch in mattpocock-skills style (leading words and
key rules, no red-flag tables), with cross-skill references remapped to this
project's equivalents. Each file carries its own attribution header.

---

Both upstream projects are used under the terms of the MIT License. Copies of
the MIT License text are available in each upstream repository and in this
repo's `LICENSE` file.
