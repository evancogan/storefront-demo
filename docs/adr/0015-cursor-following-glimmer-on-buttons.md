# 15. Cursor-following glimmer on buttons

Date: 2026-12-03
Status: Accepted

## Context

Issue 48 asks for glossy deep blue Add to cart buttons with a light reflection
that follows the mouse. CSS can't read the pointer position, so the reflection
can't follow the mouse with CSS alone.

Options considered:

- CSS only: a reflection that sweeps or pulses on hover, but doesn't follow
  the pointer.
- A small pointer handler that sets `--x` and `--y` CSS variables, with the
  reflection drawn in CSS from them.
- An animation library, or moving the app to Next.js. Neither is needed for
  one effect, and both add packages or a framework change.

The first version of the handler had no test. `npm run check` then failed the
mutation threshold from ADR 0014: the score was 80%, below the 90% limit,
because the handler's 7 mutants were not covered.

## Decision

Use a pointer handler in `ProductCard.tsx` that sets `--x` and `--y` on the
button, and draw the glossy cover and the reflection in `index.css`. The
handler is the only JavaScript for the effect, and it has its own test so the
mutation score reaches 90% without changing the threshold.

## Consequences

- The reflection follows the mouse and needs no new package.
- Reduced motion and keyboard focus get a static, centered reflection.
- Touch screens don't hover, so they see the glossy button without the
  moving reflection.
- The visual effect itself is not covered by tests. It is checked with
  screenshots in the pull request.
- If more components want this effect, move the handler into a shared helper
  and write a new record.
