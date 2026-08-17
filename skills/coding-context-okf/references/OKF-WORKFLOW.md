# OKF Workflow Rules

These rules are normative for all context created or maintained by this skill.
The canonical format source is the
[GoogleCloudPlatform OKF v0.2 specification](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md).

## Authoring Rules

Use ordinary filesystem reads and edits as the reliable primary interface.
Obsidian and Obsidian CLI may be used when available, but neither is a
dependency. If Obsidian CLI is used, always target the resolved vault name
explicitly. Never block coding work because either tool is unavailable.

OKF v0.2 takes precedence over conflicting editor conventions:

- use relative standard Markdown links for internal relationships, not
  wikilinks or leading-slash links;
- give every concept document parseable YAML frontmatter and a non-empty
  `type`;
- preserve the reserved behavior of `index.md` and `log.md`;
- avoid editor-specific syntax for semantically important information;
- use additional properties only when portable consumers may safely ignore
  them.

Do not create Markdown navigation files above repository bundle roots. Use the
canonical skeletons in [`TEMPLATES.md`](TEMPLATES.md). Replace every placeholder
with observed data and omit optional fields or sections without evidence.

## Document Format

The bundle-root `index.md` may contain only this frontmatter:

```yaml
---
okf_version: "0.2"
---
```

Other `index.md` files have no frontmatter. They list immediate concepts and
subdirectories with standard Markdown links and short descriptions.

Use relative links within each repository bundle. Although OKF also permits
leading-slash bundle-relative links, those links are ambiguous when several OKF
bundles share one directory.

`log.md` has no frontmatter. Use ISO `YYYY-MM-DD` headings, newest first, and
append only meaningful creation, promotion, stabilization, or deprecation
events.

Every other Markdown file is an OKF concept. Use only the fields warranted by
available evidence:

```yaml
---
type: <descriptive producer-defined type>
title: <human-readable title>
description: <one-sentence summary>
tags: [<short-tag>]
status: draft
generated:
  by: <agent>/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote and exact commit scope>
    title: Repository state inspected for this concept
---
```

OKF intentionally has no registered `type` taxonomy. Use clear types such as
`Software Repository`, `Branch Context`, `Work Progress`, `Decision Record`,
`Verification Record`, or another self-explanatory domain type.

Use `sources` only for materials actually inspected. Attribute specific claims
with OKF footnotes when useful. Never claim human verification unless the user
actually reviewed the content.

## Document Responsibilities

`overview.md` contains stable repository purpose, architecture, conventions,
and important commands that are not obvious from the source tree.

`context.md` contains the branch objective, non-goals, constraints, baseline,
affected areas, significant findings, and current implementation plan.

`progress.md` contains current worktree path, baseline and observed HEAD,
completed work, current work, next steps, and blockers. Keep it concise enough
to serve as a session handoff.

`decisions.md` is created only for consequential choices with alternatives and
rationale. Do not use it as a chronological scratchpad.

`verification.md` is created only when verification evidence exists. Record
commands, observed outcomes, remaining failures, and untested risks; never turn
an intended command into a claimed result.

`knowledge/` contains durable repository-level concepts only after they are
merged or verified against the default branch. Branch-specific observations
remain in the branch context until then.

## Update Lifecycle

Update branch documents:

- after meaningful discoveries or completed phases;
- before context compaction or agent handoff;
- after verification changes confidence;
- when the task reaches completion.

Do not update the vault after every tool call or minor edit.

Use `status: draft` while branch knowledge is active or unverified. After merge
or explicit verification against the default branch, change durable concepts to
`status: stable`. Mark abandoned or superseded concepts `status: deprecated`.
Keep branch folders at stable paths rather than moving them into an archive.

Update `generated.by` and `generated.at` whenever concept content changes.
Preserve unknown valid frontmatter keys when editing existing concepts.

## Safety And Version Control

- The source repository and its checked-in documentation remain authoritative.
- Never store credentials, tokens, private keys, environment values, or raw
  outputs likely to contain secrets.
- Prefer summaries with file, symbol, commit, and command references over
  copied source or long logs.
- Do not modify unrelated repository or branch bundles.
- Do not stage or commit vault changes unless the user explicitly requests it.
- Never include vault changes in commits made to a source repository.

## Validation

Check the affected repository bundle mechanically where possible:

1. Every non-reserved `.md` file has parseable YAML frontmatter.
2. Every concept has a non-empty `type`.
3. `index.md` and `log.md` obey their reserved formats.
4. Internal concept relationships use relative standard Markdown links.
5. Index entries resolve or are explicitly left as tolerated broken links.
6. The bundle root declares `okf_version: "0.2"`.
7. Progress and verification statements match current Git and command results.

Report vault files created or updated in the final implementation summary.
