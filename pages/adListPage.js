import { BasePage } from './basePage.js';

export class AdListPage extends BasePage {
  constructor(page, cardMarker = 'advertisement-card') {
    super(page);
    this.cards = page.locator(`[data-marker="${cardMarker}"]`);
  }

  cardByTitle(title) {
    return this.cards.filter({ has: this.page.getByText(title, { exact: true }) });
  }

  heartOf(card) {
    return card.locator('[data-marker="favorite-button"]');
  }

  linkOf(card) {
    return card.locator('a[href^="/advertisements/"]');
  }

  async openCard(title) {
    await this.linkOf(this.cardByTitle(title)).click();
  }

  async toggleHeart(title) {
    await this.heartOf(this.cardByTitle(title)).click();
  }
}
