import { AdListPage } from './adListPage.js';

export class RecentlyViewedPage extends AdListPage {
  constructor(page) {
    super(page);

    this.clearButton = page.getByRole('button', { name: 'Очистить историю' });
    this.emptyMessage = page.getByText('Вы ещё не смотрели объявления');
    this.toAdsButton = page.getByRole('link', { name: 'Перейти к объявлениям' });
  }

  async open() {
    await super.open('/recently-viewed');
  }

  async sortBy(label) {
    await this.page.getByRole('button', { name: /^Сначала (новые|старые)$/ }).click();
    await this.page.getByText(label, { exact: true }).click({ timeout: 5_000 });
  }

  async clear() {
    await this.clearButton.click();
  }

  async orderedIds() {
    return this.cards.evaluateAll((cards) =>
      cards.map((card) =>
        card.querySelector('a[href^="/advertisements/"]').getAttribute('href').split('/').pop(),
      ),
    );
  }
}
