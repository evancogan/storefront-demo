Closes #

## What changed

<!-- A short summary in plain words. -->

## Review checklist

Filled in by whoever opened this pull request.

Tick only what you verified. If you leave an item unticked, put the reason in parentheses at the end of its line, for example (docs only).

- [ ] I read the whole diff, including new files
- [ ] Only files in the issue's "Where" changed (lock file changes only if packages changed)
- [ ] The summary above matches the diff
- [ ] Tests cover the change, and no test was edited just to make it pass
- [ ] `/code-review` ran and its findings are listed above (required over 100 changed lines, not counting `package-lock.json` or Markdown)
- [ ] `npm run check` passes locally
- [ ] Every commit an AI tool contributed to has a `Co-authored-by` trailer for each contributing tool (see AGENTS.md)

## Merge message

Reviewer, before squash-merging: check that the final commit message keeps every
`Co-authored-by` trailer from this pull request's commits. CI can't check that
message.

## AI attribution

<!-- Required for AI agent submissions. Use the model name exposed by your tool. If it is unavailable, write "Not exposed by the tool". Humans who used no AI can omit this section. -->

Agent: <tool name; list every tool that contributed, separated by commas>
Model: <model name>
Human-only commits: <optional: SHAs of commits a human wrote alone, or delete this line>
