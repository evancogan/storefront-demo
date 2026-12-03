# Storefront Demo

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white) ![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white) ![Node](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)

[![CI](https://github.com/evancogan/storefront-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/evancogan/storefront-demo/actions/workflows/ci.yml)

An online storefront demo built with React and TypeScript. It was created from `react-demo-template`, so it starts with the same setup, checks and agent workflow.

## How changes get in

- Every change is small and starts as an issue that says what "done" means.
- Every change goes through a pull request on its own branch.
- CI runs lint, tests and a build on every pull request. Nothing merges unless it passes.
- I read every diff before merging, whether I wrote it or an AI agent did.

## What I've learned

_Do the tests in a pull request have to pass in CI, and is writing them enforced?_

Tests that are real do. CI runs `npm test` on every PR, and `AGENTS.md` requires `npm run check` to pass. Every issue is to list that CI passes. Writing tests is not enforced. A PR with no tests can still pass on CI, and the "tests cover the change" checklist item is self-reported.

_Can the new tests themselves be tested?_

They can, this is actually the primary goal of mutation testing. "Who tests the testers?" asks us who is checking and ensuring the tests are actually testing? This is even more important than ever in a post-AI computer science field. (Society of Research Software Engineering, 2025) Fail-before, pass-after runs the new tests against `main`'s code, where they should fail, then against the pull request's code. It is weak for new files, because the tests fail only because the code is missing.

_What is mutation testing?_

Mutation testing changes the code in small ways to check if a test fails for each change. The changes are small, one-at-a-time source changes such as `+` to `-`, `>` to `>=`, `true` to `false` or a number to `0`, and the tool runs the tests for each. Each altered copy of the code is called a **mutant**. If a test fails, the mutant is killed, which is good. If every test passes, the mutant survived, which points at a weak test. The mutation score is killed mutants divided by total mutants. Some mutants change nothing observable (equivalent mutants) and always survive, so the threshold stays below 100%.

See the [Stryker trial results](docs/stryker-trial-results.md) and [ADR 0014](docs/adr/0014-mutation-testing-for-new-tests.md).

### Citation

Society of Research Software Engineering. (2025, February 24). Mutation testing: Who tests the testers? [Video]. YouTube. https://www.youtube.com/watch?v=uoxT2pRenQs
