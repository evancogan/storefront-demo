# Stryker trial results

These findings come from a local trial of Stryker. The trial branch (`stryker-trial`) was not pushed, so nothing from it is in the repo.

- Stryker works with Vitest 5 and TypeScript 6. The TypeScript checker needs `tsconfigFile` set to `tsconfig.app.json`.
- Run 1 (no checker): 28 mutants, a score of 88%, about 50 seconds.
- Run 2 (with the checker): 9 mutants were compile errors, the score was about 84%, and it took about 2 minutes.
- Both runs had the same 3 survivors: an empty `id` for `tote`, for `notebook` and for `bottle`. The test that closes this gap, "every product has a non-empty id", was added after the trial ([#19](https://github.com/evancogan/storefront-demo/issues/19), [#29](https://github.com/evancogan/storefront-demo/pull/29)).
- `ProductCard.tsx` was not scored with the checker on, because its only mutant was a compile error. Stryker's "no coverage" count was 0.
- 21 of the 28 mutants were static: 17 in `products.ts` and 4 in `formatPrice.ts`. All 3 survivors were flagged static in both reports, so turning on `ignoreStatic` would have hidden the only real finding. It should stay off.
- No mutants were generated for `priceCents`.
- `npm audit` found 9 moderate issues after `npm ci` and before any Stryker package. It found 13 after installing `@stryker-mutator/core` and `@stryker-mutator/vitest-runner`, and 14 after adding `@stryker-mutator/typescript-checker`. All are in dev dependencies.

## Decision

The mutation check runs as part of `npm run check` in Stryker's incremental mode and fails when the mutation score falls below 90%. A scratch run after the trial confirmed that an incremental run reports the full score and exits with code 1 below the threshold. See [ADR 0014](adr/0014-mutation-testing-for-new-tests.md). The number can change later in a new ADR.
