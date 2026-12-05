import { BasePage } from './basePage.js';

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    this.titleInput = page.locator('[data-marker="title-input"]');
    this.descriptionInput = page.locator('[data-marker="description-input"]');
    this.priceInput = page.locator('[data-marker="price-input"]');
    this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = page.locator('[data-marker="quantity-section"] input');
    this.photoInput = page.locator('[data-marker="photo-input"]');
    this.submitButton = page.locator('[data-marker="submit-button"]');

    this.titleError = page.locator('[data-marker="title-error"]');
    this.descriptionError = page.locator('[data-marker="description-error"]');
    this.photoError = page.locator('[data-marker="photo-error"]');
    this.priceError = page.getByText('Цена не должна превышать 1 000 000 ₽');
    this.quantityError = page.getByText('Количество не должно превышать 100');
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fill({ title, description, price, quantity, photo }) {
    await this.titleInput.fill(title);
    await this.descriptionInput.fill(description);
    await this.priceInput.fill(String(price));
    if (quantity > 1) {
      await this.quantityToggle.click();
      await this.quantityInput.fill(String(quantity));
    }
    await this.photoInput.setInputFiles(photo);
  }

  async submit() {
    await this.submitButton.click();
  }
}
