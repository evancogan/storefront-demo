#!/usr/bin/env bash
# Checks a draft pull request description before the pull request is opened.
# The rules mirror the "Check the description follows the template" step of
# .github/workflows/pr-description.yml. If the two ever differ, the workflow
# is correct. The commit co-author and template-change checks stay CI-only.
set -uo pipefail

usage() {
  printf 'Usage: bash scripts/check-pr-description.sh [--draft] <description-file>\n' >&2
  exit 2
}

draft=false
if [[ ${1:-} == --draft ]]; then
  draft=true
  shift
fi

if [[ $# -ne 1 || ! -f $1 || ! -r $1 ]]; then
  usage
fi

template=.github/pull_request_template.md
template_file="$(cd "$(dirname "$0")/.." && pwd)/$template"
if [[ ! -r $template_file ]]; then
  printf 'Could not read %s.\n' "$template" >&2
  exit 2
fi

lower() {
  printf '%s' "$1" | tr '[:upper:]' '[:lower:]'
}

errors=0
fail() {
  printf 'error: %s\n' "$1"
  errors=1
}

body=$(tr -d '\r' < "$1")

# CI applies these rules to agent submissions. Locally they apply whenever the
# description has an AI attribution section.
if printf '%s\n' "$body" | grep -Eq '^## AI attribution[[:space:]]*$'; then
  attribution=$(printf '%s\n' "$body" | awk '
    /^## AI attribution[[:space:]]*$/ { in_section = 1; next }
    /^## / { in_section = 0 }
    in_section { print }
  ')
  agent=$(sed -nE 's/^Agent:[[:space:]]*([^[:space:]].*)$/\1/p' <<< "$attribution" | sed -E 's/[[:space:]]+$//')
  model=$(sed -nE 's/^Model:[[:space:]]*([^[:space:]].*)$/\1/p' <<< "$attribution" | sed -E 's/[[:space:]]+$//')
  placeholder='^(unknown|unspecified|undisclosed|unavailable|not available|n/?a|none|null|tbd|todo|model|model name|ai model|your model|your model name|agent|agent name|tool|tool name|ai|-+)$'
  if [[ ! $agent =~ [[:alnum:]] || $agent == *$'\n'* || $agent == *'<'* || $agent == *'>'* || $(lower "$agent") =~ $placeholder ||
        ! $model =~ [[:alnum:]] || $model == *$'\n'* || $model == *'<'* || $model == *'>'* || $(lower "$model") =~ $placeholder ]]; then
    fail "Add an AI attribution section with Agent and Model. If the tool does not expose the model, use 'Model: Not exposed by the tool'."
  fi
fi

if ! printf '%s\n' "$body" | grep -Eq '^Closes #[0-9]+'; then
  fail "The description needs a line like 'Closes #12'."
fi

for heading in '## What changed' '## Review checklist'; do
  if ! printf '%s\n' "$body" | grep -Fxq "$heading"; then
    fail "The description is missing the heading '$heading'."
  fi
done

# Every checklist item in the template must appear, ticked or not, with its
# wording unchanged. A reason in parentheses may follow it.
items=$(tr -d '\r' < "$template_file" | grep -E '^- \[ \] ' | sed -E 's/^- \[ \] //')
if [[ -z $items ]]; then
  fail "$template has no checklist items."
fi
checklist=$(printf '%s\n' "$body" | grep -E '^- \[[ xX]\] ' | sed -E 's/^- \[[ xX]\] //' || true)
missing=0
while IFS= read -r item; do
  [[ -n $item ]] || continue
  if ! printf '%s\n' "$checklist" | awk -v item="$item" '
      # The exact item text, optionally followed by one reason in parentheses.
      index($0, item) == 1 {
        rest = substr($0, length(item) + 1)
        if (rest ~ /^[[:space:]]*$/ || rest ~ /^[[:space:]]+\([^()]+\)[[:space:]]*$/) {
          found = 1
        }
      }
      END { exit !found }
  '; then
    missing=$((missing + 1))
  fi
done <<< "$items"
if [[ $missing -gt 0 ]]; then
  fail "$missing of the template's checklist items are missing or reworded. Copy them from $template."
fi

unreasoned=$(printf '%s\n' "$body" | ITEMS="$items" awk '
  BEGIN { n = split(ENVIRON["ITEMS"], item, "\n") }
  /^- \[ \] / {
    text = substr($0, 7)
    # Only text after the wording of a template item counts as its reason.
    best = 0
    for (i = 1; i <= n; i++) {
      if (item[i] != "" && index(text, item[i]) == 1 && length(item[i]) > best) {
        best = length(item[i])
      }
    }
    if (substr(text, best + 1) !~ /\([^()]+\)[[:space:]]*$/) {
      count++
    }
  }
  END { print count + 0 }
')
if [[ $unreasoned -gt 0 ]]; then
  fail "$unreasoned unticked checklist item(s) have no reason in parentheses at the end of the line."
fi

# Count committed changes from the merge base. With -z, renames have an
# empty path field followed by the old and new names. Use the new name like GitHub.
base=${PR_BASE:-origin/main}
if ! lines=$(git diff --numstat -z --find-renames "$base...HEAD" -- | node -e '
  const fields = require("node:fs").readFileSync(0, "utf8").split("\0");
  let total = 0;
  for (let i = 0; i < fields.length - 1; i++) {
    const [, added, deleted, path] = fields[i].match(/^(\d+|-)\t(\d+|-)\t([\s\S]*)$/);
    const name = path || fields[i += 2];
    if (/\.(md|markdown)$/i.test(name) || name === "package-lock.json" || added === "-") continue;
    total += Number(added) + Number(deleted);
  }
  console.log(total);
'); then
  fail "Cannot count the diff against $base. Fetch the target branch or set PR_BASE."
  exit 1
fi
# Only the explicit local draft path can defer a required review.
if (( lines > 100 )) && [[ $draft == true ]]; then
  if ! awk '
    /<!--/ { comment = 1 }
    comment { if (/-->/) comment = 0; next }
    /^## / { section = $0 }
    /^- \[[ xX]\] I ran a dedicated code review / {
      items++
      if (section == "## Review checklist" && $0 == "- [ ] I ran a dedicated code review on the full diff and reported the results above (hosted review pending)") pending++
    }
    END { exit !(items == 1 && pending == 1) }
  ' <<< "$body"; then
    fail "$lines changed lines. For --draft, leave the review item unchecked with (hosted review pending)."
  fi
elif (( lines > 100 )); then
  if ! awk '
    /<!--/ { comment = 1 }
    comment { if (/-->/) comment = 0; next }
    /^## / { section = $0 }
    section == "## Review checklist" && /^- \[ \] I ran a dedicated code review / { invalid++ }
    section == "## Review checklist" && /^- \[[xX]\] I ran a dedicated code review on the full diff and reported the results above[[:space:]]*$/ { checked++ }
    section == "## What changed" && /^Review tool: / {
      if ($0 ~ /^Review tool: [^<>]*[[:alnum:]][^<>]*$/ && tolower($0) !~ /^review tool: +(none|n\/a|tbd|todo|skipped) *$/) tool++
    }
    section == "## What changed" && /^Review findings: / {
      if (tolower($0) ~ /^review findings: none[[:space:]]*$/) none++
      else if ($0 ~ /^Review findings: .*[^[:space:]<>] -> .*[^[:space:]<>][[:space:]]*$/) findings++
      else invalid++
    }
    END { exit !(checked == 1 && tool == 1 && !invalid && ((none == 1 && !findings) || (!none && findings))) }
  ' <<< "$body"; then
    fail "$lines changed lines. Tick the dedicated review item and include Review tool: and Review findings: under What changed (none or finding -> fix/reason)."
  fi
fi

if [[ $errors -eq 0 ]]; then
  printf 'The description passes the template check.\n'
fi
exit "$errors"
