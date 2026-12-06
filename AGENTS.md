# Agent instructions

Rules for any AI agent working in this repo. Read only what your task needs:
this file, the issue, the files in its "Where" section, and the template
you're filling in. Read an ADR in `docs/adr/` only if the issue links it.

Read the issue with the GitHub tool `issue_read`. Take the owner and repo from
`git remote -v`; don't type them from memory.

## Project

An online storefront demo in React + TypeScript, built with Vite and tested
with Vitest. It was created from `react-demo-template`.

## Commands

- `npm ci` installs exact package versions. Use it on a fresh copy.
- `npm run dev` starts the dev server.
- `npm run format` formats all files with Prettier.
- `npm run check` runs every CI check: format, lint, typecheck, tests, build.

## Rules

- Work on one issue at a time. Start it with `bash scripts/start-issue.sh <number>`
  from an up-to-date `main` checkout. The script checks the issue before
  creating its branch. Never commit to `main`.
- Only change the files listed in the issue's "Where" section.
- Only change a test if the issue's "Where" lists the test file and says which tests change and why. Never edit or delete a test just to make it pass. If a test looks wrong and the issue doesn't cover it, stop and say so.
- Don't add, remove or upgrade packages unless the issue asks for it.
- TypeScript stays on version 6 (ADR 0001).
- Templates are read-only. Copy `.github/pull_request_template.md` into the
  pull request's description, or a file from `.github/ISSUE_TEMPLATE/` into the
  issue's body, and fill it in there. Never edit the template files unless the
  issue's "Where" lists them.
- In the pull request's description, fill in every section and follow the
  checklist rule. Say plainly what you didn't finish or couldn't verify.
- When the change is done, commit it, push the branch and open a pull request.
- If the diff changes more than 100 lines, not counting `package-lock.json` or
  Markdown files, run `/code-review` before opening the pull request. Fix what
  it finds, or say in the description why you didn't, and list its findings
  under "What changed".
- Credit AI tools in commits as described under "Commit attribution" below.
- Never force-push. If a push is rejected, stop and say so.
- Never merge a pull request. A human merges after review.
- Only work on issues labeled `ready`. If an issue isn't labeled `ready`,
  stop and say so.
- When you write an issue, label it `proposed`, never `ready`.
- Include an `## AI attribution` section in every issue and pull request you
  open. Fill in `Agent:` with the tool and `Model:` with the model name exposed
  by that tool. If the tool does not expose it, use
  `Model: Not exposed by the tool`.
- Make every issue and pull request you open show up in @evancogan's GitHub
  lists ("Assigned to me", "Mentions me", "Review requests"):
  - Mention `@evancogan` in the body of every issue and pull request.
  - Assign every issue and pull request to `evancogan`.
  - Request `evancogan` as a reviewer on every pull request. If GitHub refuses
    because the pull request author is the same account, say so in the
    description and rely on the mention and assignment.

## Commit attribution

Every commit an AI tool contributed to ends with a `Co-authored-by` trailer for
each tool that contributed to that commit, so GitHub credits it:

```
Fix the cart total

Why the total was wrong.

Co-authored-by: Claude <noreply@anthropic.com>
Co-authored-by: Codex <267193182+codex@users.noreply.github.com>
```

- Format: `Co-authored-by: Name <email>`, one per line, in the message's last
  paragraph, after a blank line. Nothing may follow the trailers except other
  trailers.
- Credit only tools that contributed to that commit. Don't credit a tool
  because of an account name, and don't copy a trailer from another commit.
- Use the tool's identity from the table. A name may carry a model suffix
  (`Claude Sonnet 5.5 <noreply@anthropic.com>`); the email must match exactly.
- A commit a human wrote alone needs no trailer. List its SHA after
  `Human-only commits:` in the pull request's AI attribution section.
- Name every contributing tool in the pull request's `Agent:` line, separated
  by commas (`Agent: Claude Code, Codex`).

| Tool   | Co-author trailer identity                         |
| ------ | -------------------------------------------------- |
| Claude | `Claude <noreply@anthropic.com>`                   |
| Codex  | `Codex <267193182+codex@users.noreply.github.com>` |

The source of truth is `AI_COAUTHORS` in `.github/workflows/pr-description.yml`.
To support a new tool, add one line there (`Match | Name <email>`) using the
tool's GitHub-linked identity, and add it to this table. The PR description
check fails, with a message saying what to fix, when a declared tool has no
identity, a trailer is missing or malformed, or a commit credits a tool the
pull request doesn't declare. Its examples run in the same workflow.

GitHub's "Squash and merge" builds a new message and keeps `Co-authored-by`
trailers from the commits, but CI can't see that message. The human merging
checks that the final message still has every trailer before confirming.
Whether GitHub links a new identity (and lists it as a contributor) can only be
checked after attributed commits reach `main`; report anything it doesn't link.

The check blocks merging only if it's a required status check: in the
repository's Settings → Rules (or Branches) → branch protection for `main`,
require the `description` check from the "PR description" workflow.

## When to stop and ask

- You can't read the issue. Don't guess what it says.
- The fix needs a file that isn't listed in the issue's "Where".
- The issue can be read two ways that lead to different code.
- `npm run check` still fails after three attempts at a fix.
- A test fails and the test itself looks wrong.
- The task would mean adding or upgrading a package, or going against an ADR.
