# 16. What happens when a diff exceeds 100 lines?

Date: 2026-12-14
Status: Accepted

## Context

[ADR 0012](0012-code-review-on-large-diffs.md) required review before opening
a large PR. On [PR #60](https://github.com/evancogan/storefront-demo/pull/60#issuecomment-7488989836),
the local review failed and the hosted reviewer needed a PR URL.

## Decision

Count additions plus deletions across the full PR, excluding Markdown and
`package-lock.json`. **At 100 lines, dedicated review is optional. At 101 lines,
it is required.** Only the local draft check can defer it.

| Scenario                                                                | Default local | Local draft | CI draft | CI ready |
| ----------------------------------------------------------------------- | ------------- | ----------- | -------- | -------- |
| 100 counted lines plus 600 excluded, review unchecked with a reason     | Pass          | Pass        | Pass     | Pass     |
| 101 lines, hosted review pending                                        | Fail          | Pass        | Fail     | Fail     |
| 101 lines, review checked but report missing                            | Fail          | Fail        | Fail     | Fail     |
| 101 lines, completed local or hosted review with report and checked box | Pass          | Fail        | Pass     | Pass     |
| Missing issue link or unavailable diff, at any size                     | Fail          | Fail        | Fail     | Fail     |

## Consequences

- For the **default local** check (`npm run check:pr -- <file>`), complete the required full-diff
  review before opening the PR. Under “What changed”, name the tool and report
  each finding with its fix or reason for deferral, or state there were none.
- Use **local draft** (`npm run check:pr -- --draft <file>`) if local review fails
  or the reviewer needs a PR URL. Leave the box unchecked with
  `(hosted review pending)`. Open a draft and request review after each push.
- **CI** applies the same rule to drafts and ready PRs. Link the hosted result
  for the current commit, finish the report, tick the box and rerun the default
  check before marking ready. CI rechecks the declaration and report. The human
  reviewer verifies the link and commit and has final approval.
