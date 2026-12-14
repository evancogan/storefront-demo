# 16. Allow hosted code review on draft pull requests

Date: 2026-12-14
Status: Accepted

## Context

[ADR 0012](0012-code-review-on-large-diffs.md) required review before opening
a pull request. On [PR #60](https://github.com/evancogan/storefront-demo/pull/60),
the local reviewer could not authenticate. The hosted reviewer
[completed the review](https://github.com/evancogan/storefront-demo/pull/60#issuecomment-7488989836)
but needed an open pull request to start.

## Decision

For diffs over 100 additions plus deletions, excluding Markdown and
`package-lock.json`, run a dedicated review of the full diff before opening
the PR. If local review fails or the reviewer needs a PR URL, open a draft
and complete hosted review before marking it ready for human review.

## Consequences

- Leave the review item unchecked with `(hosted review pending)` and run
  `npm run check:pr -- --draft <file>`. Only the local check defers review.
  CI keeps failing while review is pending and rechecks on `ready_for_review`.
- Request hosted review again after each push. Under “What changed”, link the
  result for the current head, name the tool and record findings with fixes or
  reasons for deferral, or state that there were none. Tick the item, rerun
  the normal check and update the description before marking the PR ready.
- CI checks the declaration and report. The human reviewer verifies the
  linked result and commit and retains final approval. Revisit manual
  verification if integrations expose a reliable way to check the reviewed commit.
