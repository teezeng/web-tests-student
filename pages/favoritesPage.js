import { AdListPage } from './adListPage.js';

export class FavoritesPage extends AdListPage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByText('В избранном пока пусто');
    this.searchInput = page.locator('[data-marker="favorites-search"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async search(text) {
    await this.searchInput.fill(text);
  }
}
