# Rundown list – E2E tests (Target C: TodoMVC)

Playwright + TypeScript UI tests against https://demo.playwright.dev/todomvc, used as a stand-in
for a rundown list (todo = rundown item, completed = **floated**).

## Run it
Prerequisites: **Node 18+** and internet access (macOS, Windows or Linux).

```bash
npm run setup   # npm ci + downloads the Chromium browser for Playwright
npm test        # runs the tests headless
npm run report  # opens the HTML report
```
Evidence of a run: the HTML report (with a screenshot for every test) is committed in [`report/`](report/index.html).

## Approach
- **Two scenarios**, each a readable sequence of `test.step`s that asserts *list and counter together* after every action:
  1. **Build & edit**: add 3 items → rename → float → un-float → delete → delete the rest (footer disappears).
  2. **Filter**: Active / Completed (floated) / All views show the right items in the right order, the
     counter ignores the filter, floating an item from the Active view removes it from that view, and
     *Clear completed* removes only floated items.
- **Page object** (`tests/pages/RundownPage.ts`) holds all selectors and actions; specs read as behaviour.
- **Fixture** gives every test its own page object on a fresh, empty list (new browser context) and checks
  it really is empty first.
- **Own, unique data**: titles carry a timestamp + random suffix, so tests run alone, in any order, in parallel.
- **Resilient locators**: roles, placeholders and `data-testid`s, no CSS/XPath; only web-first assertions, no fixed waits.

## What I chose not to automate (and why)
- **Targets A and B**: C covers the rundown behaviours (add/edit/float/delete/filter) with the least
  setup and no shared, resetting data.
- Persistence after reload, keyboard edge cases (Escape cancels edit, empty title deletes), toggle-all,
  cross-browser runs: useful, but with a 1–2 scenario budget they add breadth rather than depth.

## Assumptions
- "Floated" maps to TodoMVC's *completed*; the "Completed" filter is the floated view.
- The counter ("N items left") counts non-floated items regardless of the active filter.
- No known defects were found, so there are no `test.fail()`/`skip` tests.

## Slow or unavailable site
The demo is a public site. The config uses generous timeouts (20 s navigation, 10 s assertions) and
**1 retry**, so a slow network doesn't fail the run. A test that only passes on retry is marked *flaky*
in the report. If the site is down, the tests fail in the fixture's `goto()` step, which makes the cause clear.

## With more time
- The behaviours listed above, plus Firefox/WebKit projects and a CI workflow (GitHub Actions) that publishes the report.
- Target A: implement SPEC-1…4 as a small module with unit tests (boundary cases such as `59:59`, `60:00`, bad input).
- Visual check of colours (e.g. over/under red/green) where the real app has them.
