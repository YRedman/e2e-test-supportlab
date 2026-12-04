# Rundown list E2E tests (Target C: TodoMVC)

Playwright and TypeScript tests for https://demo.playwright.dev/todomvc.
I used TodoMVC as a stand-in for a rundown list: a todo is a rundown item,
and a completed todo is a floated item.

## How to run

You need Node 18 or newer and an internet connection.

    npm run setup     (installs dependencies and the Chromium browser)
    npm test          (runs the tests)
    npm run report    (opens the HTML report)

A report from a passing run, with screenshots, is in the `report` folder.

## What I automated and why

I chose two scenarios that cover the main rundown actions. After every step,
each test checks both the list and the counter.

1. Build and edit: add 3 items, rename one, float it, un-float it, then delete
   all items until the list is empty.
2. Filters: check that Active, Completed (floated) and All show the right items
   in the right order, that the counter doesn't change with the filter, and that
   Clear completed only removes floated items.

How the tests are built:
- All selectors and actions are in one page object (tests/pages/RundownPage.ts),
  so the tests read like steps a user would take.
- Each test starts with a new, empty list and creates its own data. Titles
  include a timestamp, so tests can run alone, in any order or in parallel.
- Locators use roles, placeholders and test IDs, not CSS or XPath to keep integrity of locators.
  There are also no fixed waits.

## What I did not automate

- Targets A and B. Target C covers the rundown actions with the least setup
  and no shared data that resets.
- Reload persistence, keyboard cases (Escape, empty title), toggle all and
  other browsers. These are useful, but with only 1 or 2 scenarios
  I chose depth over breadth.

## Assumptions

- "Floated" is the same as "completed" in TodoMVC.
- The "items left" counter only counts items that are not floated,
  whatever filter is selected.
- I found no defects, so no tests are marked as failing or skipped.
- Playwright is pinned to 1.61 because it is the last version that supports Node 18.

## If the site is slow or down

The demo is a public site, so the tests use longer timeouts (20 s for page
loads, 10 s for checks) and retry once. A test that only passes on retry is
marked as flaky in the report. If the site is down, the tests fail at the
first page load, so the cause is easy to see.

## With more time

- Add the cases listed above, run on Firefox and WebKit, and add a GitHub
  Actions workflow that runs the tests and publishes the report.
- Target A: implement the timing rules (SPEC-1 to SPEC-4) and unit test edge
  cases like 59:59, 60:00 and invalid input.
