---
title: "Every cleanup becomes a rule"
description: "I run a gardener agent on two codebases. It only opens PRs, and every PR has to leave a rule behind. Three real PRs, and the review that found bugs in the rule itself."
pubDate: 2026-12-14
tags:
  - ai
  - agents
  - softwareengineering
  - codequality
heroImage: ./hero.png
heroAlt: "Every cleanup becomes a rule, masushi.dev."
canonical: https://masushi.dev/blog/every-cleanup-becomes-a-rule
draft: false
---

Cleaning up a codebase with an agent is easy to demo. Point it at the repo, ask for dead code, get a satisfying diff. I've done it. The diff feels great for about a week. Then the same kind of mess grows back, because nothing in the repo remembers why it was a mess in the first place.

So I changed the deal.

On two codebases I maintain, Tracky (open source) and Redirections (private), a gardener agent called samwise does the weeding. It has one job and one hard constraint: open pull requests, never merge them. And every PR has to carry two things: the weed it removed, and the rule that stops that weed from coming back.

The cleanup is worth something once. The rule keeps paying.

## The setup

- samwise opens PRs and comments. It never merges. The merge is a separate step: green CI first, then a check on the build and on production afterwards.
- The PRs show up under my GitHub account, and the body of each one says samwise wrote it. No pretending a human typed it.
- Every PR has the same shape: the weed it found, why it matters, the rule that prevents it from now on, and evidence before and after.

That last point is the whole trick. "Remove unused stuff" is a chore. "Remove unused stuff, then make the build fail the next time it shows up" is a change to the system.

Here are the three PRs I can point at. Not five. Three. That's what exists.

## 1. Twenty-three components nobody imported (Redirections #245)

**The weed.** `src/components/ui` had 23 shadcn components that no file outside that folder imported: accordion, carousel, calendar, drawer, resizable, tabs and others. Five dependencies existed only to serve them: `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-resizable-panels` and `vaul`.

**The cleanup.** All of it deleted.

**The rule.** `HR-TASTE-05` (`noUnusedUiModules`) in the repo's taste linter. It runs on every lint, CI included, and scans all of `src`. A file in `components/ui` fails the check if nothing outside the folder imports it, directly or through other ui modules. The error message says what to do: delete it or use it. And an alignment validator makes sure nobody quietly switches the rule off.

Twenty-three files is the cleanup. A failing check for file twenty-four is the point.

## 2. A real server module hiding behind @ts-nocheck (Redirections #246)

**The weed.** `src/server/lib/export-formats.ts` is a real server module, and it started with `// @ts-nocheck`. That one line hid the whole export formatter from the type checker. A second file, `resizable.tsx`, had the same directive: it had fallen behind a library update and nobody imported it anyway.

**The cleanup.** The directive came off the first file, which now passes typecheck with no behavior change. The second file was deleted.

**The rule.** `HR-TASTE-06` (`noTypeSuppression`). It fails on `@ts-nocheck`, `@ts-ignore` and `@ts-expect-error` across production code (`src`, `convex`, `workers`). Generated files and tests stay out of scope. The rule's own test uses the original line from `export-formats.ts` as its fixture.

I like that detail more than I should. The bug report became the test case.

## 3. One month that counted two (Tracky #106)

This one is public, so you can [read the PR](https://github.com/masushidotdev/tracky/pull/106).

**The weed.** The end-of-month bound had been copied into more than one file, and one copy was wrong. With a 1-based month, `Date.UTC(year, month, 1)` already gives you the first day of the next month, because `Date.UTC` treats the month as 0-based. The copy in `getSpendingByCategory` then added another month on top:

```ts
const date = new Date(Date.UTC(year, month, 1));
date.setUTCMonth(date.getUTCMonth() + 1);
```

For `2026-07` that returns `2026-09-01` as the exclusive bound. July's category spending quietly included all of August. Nothing crashed. The number was just wrong.

**The cleanup.** The private copies in `convex/banking/transactions.ts` and `convex/analyst/queries.ts` are gone. Everything now uses `periodEndDate` and `currentPeriod` from one place, `convex/banking/planActivity.ts`.

**The rule.** An architecture test, "a calendar month has one exclusive end date". It fails if `periodEndDate` or `currentPeriod` is declared again anywhere under `convex/`, and the failure message explains where to import them from and why a second `Date.UTC` counts two months. The same bound is written down in `docs/architecture.md`.

The PR also says what it left alone on purpose: a UTC midnight rollover in the frontend's date formatting. That's a separate problem, and a gardener that fixes everything it touches is not a gardener. It's a refactor with no owner.

## The rule needed a review too

This is the part I didn't expect.

On Redirections #245, before the merge, a second agent running a different model reviewed samwise's PR. It didn't find problems in the cleanup. It found two bugs in the rule. The check didn't recognize relative imports, and it counted `.deprecated` files and tests as real usage, so some components would have looked "used" when they weren't. Three findings, two real bugs. samwise fixed both in a commit on the same PR, and then it merged.

On Tracky #106, a second model reviewed the fix too. It called the core change sound and ran the suite: 1,315 tests green. Then it went after the rule. The architecture test is a regex over source files. It can trip on an innocent local variable that happens to be named `periodEndDate`, and it misses the same bug written under a different name, or as an inline `Date.UTC` calculation. It also pointed out that the new regression test only covered the upper edge of the month.

Both reviews say the same thing. A rule is code. A rule written by an agent deserves the same review as code written by an agent. And a name-level rule is a fence, not a proof: it stops the exact mistake you saw, not the whole family.

I'm fine with that. A fence that stops a mistake you've already paid for once is still a good fence. Just don't confuse it with a guarantee.

## What I'd steal from this

- **One weed, one PR, one rule.** If a cleanup can't name the rule it leaves behind, it's probably not done.
- **Make the error message teach.** "Delete it or use it." "Import it from here, and here's why." The next agent, or human, reads the failure, not your wiki.
- **Protect the rule from the easy off switch.** If disabling a check is one line, someone will write that line on a Friday.
- **Review the rule with a different model.** The one that wrote it is the worst reviewer of its own blind spots.
- **Keep the gardener out of the merge.** It proposes. Something else decides.

## What it doesn't do

It doesn't make a codebase clean. It makes specific mistakes expensive to repeat. Over time those add up, but only for the mistakes you've actually seen. The same family of bugs under a new name still gets through, and the #106 review said so in plain words.

That's the honest scope. Not "AI keeps my code clean". More like: every time I pay for a mistake, the repo keeps the receipt.

Earlier this month I wrote that [a software factory is not a smarter coding assistant](https://masushi.dev/blog/a-software-factory-is-not-a-smarter-coding-assistant): it's a contract. A gardener that turns every cleanup into a rule is one small clause of that contract, written by the repo for the next agent that walks in.
