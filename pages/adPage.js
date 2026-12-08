import { BasePage } from './basePage.js';

export class AdPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="ad-title"]');
    this.description = page.locator('[data-marker="ad-description"]');
    this.price = page.locator('[data-marker="ad-price"]');
    this.quantity = page.locator('[data-marker="ad-quantity"]');
    this.editButton = page.locator('[data-marker="ad-actions-edit-button"]');
    this.deleteButton = page.locator('[data-marker="ad-actions-delete-button"]');
  }

  async open(id) {
    await this.page.goto(`/advertisements/${id}`);
  }

  photo(title) {
    return this.page.getByAltText(`${title} - фото`);
  }
}
