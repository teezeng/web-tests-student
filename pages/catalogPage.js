import { AdListPage } from './adListPage.js';

export class CatalogPage extends AdListPage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
  }

  async search(text) {
    await this.searchInput.fill(text);
  }
}
