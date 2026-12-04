import { test as base } from '@playwright/test';
import { RundownPage } from './pages/RundownPage';

// Fixture: every test gets its own page object on a freshly opened, empty list (new browser context).
const test = base.extend<{ rundown: RundownPage }>({
  rundown: async ({ page }, use) => {
    const rundown = new RundownPage(page);
    await rundown.goto();
    await rundown.expectEmpty();
    await use(rundown);
  },
});

// Unique titles per test so each test owns its data and can run alone, in any order, in parallel.
const unique = (label: string) => `${label} ${Date.now()}-${Math.floor(Math.random() * 1e4)}`;

test('build and edit a rundown: add, rename, float and delete keep list and counter consistent', async ({ rundown }) => {
  const intro = unique('Intro');
  const news = unique('News');
  const weather = unique('Weather');
  const sports = unique('Sports');

  await test.step('add items in running order', async () => {
    await rundown.add(intro, news, weather);
    await rundown.expectState([intro, news, weather], 3);
  });

  await test.step('rename an item in place', async () => {
    await rundown.rename(weather, sports);
    await rundown.expectState([intro, news, sports], 3);
  });

  await test.step('float an item: it stays in the list but no longer counts', async () => {
    await rundown.float(news);
    await rundown.expectState([intro, news, sports], 2);
  });

  await test.step('un-float it again: counter goes back up', async () => {
    await rundown.unfloat(news);
    await rundown.expectState([intro, news, sports], 3);
  });

  await test.step('delete an item', async () => {
    await rundown.delete(intro);
    await rundown.expectState([news, sports], 2);
  });

  await test.step('delete the rest: list and footer disappear', async () => {
    await rundown.delete(news);
    await rundown.delete(sports);
    await rundown.expectEmpty();
  });
});

test('filter a rundown: Active / Floated views and counter stay consistent', async ({ rundown }) => {
  const opener = unique('Opener');
  const interview = unique('Interview');
  const closer = unique('Closer');

  await rundown.add(opener, interview, closer);
  await rundown.float(interview);

  await test.step('Active shows only non-floated items', async () => {
    await rundown.filter('Active');
    await rundown.expectState([opener, closer], 2);
  });

  await test.step('Completed (floated) shows only floated items; counter is unchanged', async () => {
    await rundown.filter('Completed');
    await rundown.expectState([interview], 2);
  });

  await test.step('floating from the Active view removes the item from that view', async () => {
    await rundown.filter('Active');
    await rundown.float(closer);
    await rundown.expectState([opener], 1);
  });

  await test.step('All shows everything in original order', async () => {
    await rundown.filter('All');
    await rundown.expectState([opener, interview, closer], 1);
  });

  await test.step('Clear completed removes only floated items', async () => {
    await rundown.clearFloatedButton.click();
    await rundown.expectState([opener], 1);
  });
});
