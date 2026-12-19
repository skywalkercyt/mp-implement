# Install codex-mp-implement 4.2

This guide installs the standalone `codex-mp-implement` skill for direct use in Codex. Version `4.2` identifies this project's local adaptation.

Install only the `codex-mp-implement/` directory. Its four runtime files are:

```text
codex-mp-implement/
  SKILL.md
  agents/openai.yaml
  references/codex-runtime.md
  references/agent-prompts.md
```

No other skill, CLI change, hook, model setting, or `config.toml` edit is required by this skill. Keep the supplied `LICENSE` and `NOTICE.md` with the source or package when redistributing it.

## Choose the source

Select the revision you reviewed. The default clone uses the default branch. For the 4.2 preview, insert `--branch feat/codex-native-skill` after `git clone` while that branch is available. To pin a reviewed revision, run `git checkout --detach <full-commit-SHA>` in the fresh clone with the actual SHA. Verify that `skills/codex-mp-implement/SKILL.md` declares 4.2 before copying.

```sh
git clone https://github.com/skywalkercyt/mp-implement.git
cd mp-implement
```

From an extracted standalone package, work in the directory containing `INSTALL.md`, `LICENSE`, `NOTICE.md`, and `codex-mp-implement/`. Select that `codex-mp-implement/` directory; a standalone package has no enclosing `skills/` directory.

To build the package yourself from a clone, use Node.js 22 or newer:

```sh
npm ci --ignore-scripts
npm run validate
npm test
npm run pack:codex
```

The output is `dist/codex-mp-implement-4.2/`. These commands build a local package; they do not upload or publish a release. Installing an already extracted package requires no Node.js or npm.

## Choose the destination

The independent installation convention used here is `$CODEX_HOME/skills/codex-mp-implement/`. When `CODEX_HOME` is unset, the examples use the current user's `.codex/skills/codex-mp-implement/`.

Skill discovery depends on the Codex host. Current OpenAI documentation lists the personal location as `$HOME/.agents/skills`; verify which location your host discovers before copying. If it uses that location, change only the destination root in the example below. Install one independent copy, then confirm it appears in `/skills`. See the [official skill discovery and invocation guidance](https://learn.chatgpt.com/docs/build-skills).

Do not copy this repository's entire `skills/` tree into Codex or into both CLI environments. Do not link a Claude/Kimi installation and a Codex installation to the same runtime files.

## PowerShell

In a clone's root, choose the source:

```powershell
$codexSkillSource = (Resolve-Path -LiteralPath '.\skills\codex-mp-implement').Path
```

In an extracted package's root, use this source instead:

```powershell
$codexSkillSource = (Resolve-Path -LiteralPath '.\codex-mp-implement').Path
```

Then copy to a new destination:

```powershell
$codexSkillRoot = if ($env:CODEX_HOME) {
    Join-Path $env:CODEX_HOME 'skills'
} else {
    Join-Path ([Environment]::GetFolderPath('UserProfile')) '.codex/skills'
}
# If your host discovers .agents/skills, set that root here before continuing.
$codexSkillTarget = Join-Path $codexSkillRoot 'codex-mp-implement'
if (Test-Path -LiteralPath $codexSkillTarget) {
    throw "Target exists: $codexSkillTarget. Compare and back up before updating."
}
if (-not (Test-Path -LiteralPath $codexSkillRoot)) {
    New-Item -ItemType Directory -Path $codexSkillRoot -ErrorAction Stop | Out-Null
}
Copy-Item -LiteralPath $codexSkillSource -Destination $codexSkillTarget -Recurse -ErrorAction Stop
Get-ChildItem -LiteralPath $codexSkillTarget -Recurse -File | Select-Object FullName
```

## POSIX shell

In a clone's root, choose the source:

```sh
codex_skill_source="$(pwd)/skills/codex-mp-implement"
```

In an extracted package's root, use this source instead:

```sh
codex_skill_source="$(pwd)/codex-mp-implement"
```

Then copy to a new destination:

```sh
codex_skill_root="${CODEX_HOME:-$HOME/.codex}/skills"
# If your host discovers .agents/skills, set that root here before continuing.
codex_skill_target="$codex_skill_root/codex-mp-implement"
(
    set -eu
    test -f "$codex_skill_source/SKILL.md"
    if [ -e "$codex_skill_target" ] || [ -L "$codex_skill_target" ]; then
        printf '%s\n' "Target exists: $codex_skill_target. Compare and back up before updating." >&2
        exit 1
    fi
    mkdir -p "$codex_skill_root"
    cp -R "$codex_skill_source" "$codex_skill_target"
    find "$codex_skill_target" -type f
)
```

If a destination already exists, stop and compare its files with the selected source. Preserve a backup outside all skill discovery directories, reconcile local changes, and update only that installation deliberately. These examples do not overwrite an existing installation.

## Confirm discovery and use

Check that the installed folder contains the four runtime files listed above and that `SKILL.md` declares version `4.2`. In Codex CLI or the IDE extension, open `/skills` and select `codex-mp-implement`, or include the explicit mention in a prompt:

```text
$codex-mp-implement path/to/approved-prd.md
```

An approved PRD or a self-contained request is enough unless the project requires a tracker. If you supply a ticket, include its project or link. For work that pauses, keep the same authorized checkpoint with the model, reasoning effort, current action, remaining limits and resume condition.

Codex normally detects skill changes automatically. If the skill does not appear, restart the session and check the host's discovery location and duplicate skill names. Avoid adding hooks or changing model configuration for discovery.

This entry runs the work inside Codex with the selected model and reasoning effort. `deepseek-mp-implement` is a separate legacy entry invoked from Claude Code that delegates through its Codex bridge. Installing this package does not install that bridge.

## Validation limits

Repository CI validates files, builds the standalone package and runs Node tests without calling models. Check skill discovery and real integration in your target environment. Short local exercises cannot establish multi-hour reliability.
