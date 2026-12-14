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
- Change a `ready` issue's "Where" or "Done when" only when @evancogan asks. Add a note to each changed item saying where he asked (a link or "in the agent session").
- Only change a test if the issue's "Where" lists the test file and says which tests change and why. Never edit or delete a test just to make it pass. If a test looks wrong and the issue doesn't cover it, stop and say so.
- Don't add, remove or upgrade packages unless the issue asks for it.
- TypeScript stays on version 6 (ADR 0001).
- Templates are read-only. Copy `.github/pull_request_template.md` into the
  pull request's description, or a file from `.github/ISSUE_TEMPLATE/` into the
  issue's body, and fill it in there. Never edit the template files unless the
  issue's "Where" lists them.
- In the pull request's description, fill in every section and follow the
  checklist rule. Say plainly what you didn't finish or couldn't verify.
- Commit the changes and fetch the target branch before checking the saved PR
  description (default `origin/main`, override with `PR_BASE`). Run
  `npm run check:pr -- <file>` before opening the PR unless using the draft
  procedure below. Push the branch and open the PR.
- Over 100 additions plus deletions across the PR, excluding Markdown and
  `package-lock.json`, require a dedicated full-diff review. Normally run it
  before opening the PR, e.g. `codex review --base origin/main` or `/code-review`.
  A request, a failed run or reading your own diff alone does not qualify.
  Fix findings or explain why they remain open. Report the tool and results
  under "What changed" using the template and tick the review item.
- If review needs a PR URL or the local command fails, leave the review item
  unchecked with `(hosted review pending)`. Run `npm run check:pr -- --draft <file>`
  and open a draft PR. Request a full-diff review through the integration
  (e.g. comment `@codex review`) and wait for completion. CI stays red while
  review is pending. Request a fresh review after any change to the head commit.
- Before marking the draft ready, link the completed hosted result for the current
  head under "What changed", finish the report and tick the review item. Rerun
  `npm run check:pr -- <file>` without `--draft`, update the PR description, then
  mark it ready. The human reviewer verifies the linked result and commit.
- End the message of every commit an AI tool contributed to with a
  `Co-authored-by` trailer (see "Commit attribution" below).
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
  - Request `evancogan` as a reviewer when the PR is ready. If GitHub refuses
    because the pull request author is the same account, say so in the
    description and rely on the mention and assignment.

## Commit attribution

An AI tool that contributed to a commit gets credit through a trailer on that
commit: `Co-authored-by: Name <email>`, in the message's last paragraph, after a
blank line. Use the tool's own GitHub-linked identity, for example:

```
Co-authored-by: Claude <noreply@anthropic.com>
Co-authored-by: Codex <noreply@openai.com>
```

- Credit only tools that contributed. Don't copy a trailer from another commit.
- A commit a human wrote alone needs no trailer, and a pull request with no
  `Agent:` in its AI attribution section isn't checked.
- When a pull request declares an `Agent:`, the PR description check requires
  every commit in it (merge commits aside) to carry a well-formed trailer. It
  doesn't check whose identity it is.
- Squash merges: GitHub keeps trailers from the commits, but CI can't see the
  final message. Whoever merges checks that every `Co-authored-by` trailer is
  still in it.

## When to stop and ask

- You can't read the issue. Don't guess what it says.
- The fix needs a file that isn't listed in the issue's "Where".
- The issue can be read two ways that lead to different code.
- `npm run check` still fails after three attempts at a fix.
- A test fails and the test itself looks wrong.
- The task would mean adding or upgrading a package, or going against an ADR.
