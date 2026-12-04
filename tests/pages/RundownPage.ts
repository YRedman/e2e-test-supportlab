import { expect, type Locator, type Page } from '@playwright/test';

/**
 * TodoMVC used as a stand-in for a rundown list: todo = rundown item, completed = "floated".
 * Keeps selectors in one place so the specs read as behaviour, not DOM details.
 */
export class RundownPage {
  readonly newItemInput: Locator;
  readonly items: Locator;
  readonly counter: Locator;
  readonly clearFloatedButton: Locator;

  constructor(private readonly page: Page) {
    this.newItemInput = page.getByPlaceholder('What needs to be done?');
    this.items = page.getByTestId('todo-item');
    this.counter = page.getByTestId('todo-count');
    this.clearFloatedButton = page.getByRole('button', { name: 'Clear completed' });
  }

  async goto() {
    await this.page.goto('/todomvc/');
    await expect(this.newItemInput).toBeVisible();
  }

  item(title: string): Locator {
    return this.items.filter({ has: this.page.getByTestId('todo-title').getByText(title, { exact: true }) });
  }

  async add(...titles: string[]) {
    for (const title of titles) {
      await this.newItemInput.fill(title);
      await this.newItemInput.press('Enter');
    }
  }

  async rename(oldTitle: string, newTitle: string) {
    await this.item(oldTitle).dblclick();
    const editor = this.page.getByRole('textbox', { name: 'Edit' });
    await editor.fill(newTitle);
    await editor.press('Enter');
  }

  // A plain click, not check(): under the Active/Completed filters the item leaves the view
  // as soon as it is toggled, so check() could never re-verify it. Specs assert the outcome instead.
  async float(title: string) {
    await this.toggle(title, false);
  }

  async unfloat(title: string) {
    await this.toggle(title, true);
  }

  private async toggle(title: string, expectedChecked: boolean) {
    const checkbox = this.item(title).getByRole('checkbox');
    await expect(checkbox).toBeChecked({ checked: expectedChecked }); // guard: don't toggle the wrong way
    await checkbox.click();
  }

  async delete(title: string) {
    const item = this.item(title);
    await item.hover(); // the delete button only appears on hover
    await item.getByRole('button', { name: 'Delete' }).click();
  }

  async filter(name: 'All' | 'Active' | 'Completed') {
    await this.page.getByRole('link', { name, exact: true }).click();
  }

  /** Asserts the visible list (in order) and the "N items left" counter together. */
  async expectState(visibleTitles: string[], activeCount: number) {
    await expect(this.page.getByTestId('todo-title')).toHaveText(visibleTitles);
    const word = activeCount === 1 ? 'item' : 'items';
    await expect(this.counter).toHaveText(`${activeCount} ${word} left`);
  }

  /** With no items at all the app hides the list footer (counter + filters). */
  async expectEmpty() {
    await expect(this.items).toHaveCount(0);
    await expect(this.counter).toBeHidden();
  }
}
