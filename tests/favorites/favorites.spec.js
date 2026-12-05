import { test, expect } from '../../fixtures/ads.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { uniqueTitle } from '../../helpers/data.js';

async function addToFavorites(catalog, title) {
  await catalog.search(title);
  await catalog.toggleHeart(title);
  await expect(catalog.heartOf(catalog.cardByTitle(title)), 'Сердечко в каталоге').toHaveAttribute(
    'aria-pressed',
    'true',
  );
}

test.describe('Избранное', () => {
  test('Первое открытие: пустое избранное', async ({ page }) => {
    // Arrange
    const favorites = new FavoritesPage(page);

    // Act
    await favorites.open();

    // Assert
    await expect(favorites.heading).toHaveText('Избранное');
    await expect(favorites.emptyMessage).toBeVisible();
    await expect(favorites.cards).toHaveCount(0);
  });

  test('Добавление из каталога: сердечко выбрано, карточка в избранном с тем же названием и ID', async ({
    page,
    ads,
  }) => {
    // Arrange
    const ad = await ads.create(uniqueTitle('FavAdd'));
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);
    await catalog.open();

    // Act
    await addToFavorites(catalog, ad.title);
    await favorites.open();

    // Assert
    const card = favorites.cardByTitle(ad.title);
    await expect(card).toBeVisible();
    await expect(favorites.linkOf(card), 'ID карточки в избранном').toHaveAttribute(
      'href',
      `/advertisements/${ad.id}`,
    );
  });

  test('Обновление страницы: карточка и выбранное сердечко сохраняются', async ({ page, ads }) => {
    // Arrange
    const ad = await ads.create(uniqueTitle('FavReload'));
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);
    await catalog.open();
    await addToFavorites(catalog, ad.title);
    await favorites.open();

    // Act
    await page.reload();

    // Assert
    const card = favorites.cardByTitle(ad.title);
    await expect(card).toBeVisible();
    await expect(favorites.heartOf(card), 'Сердечко после обновления').toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('Удаление из избранного: карточка исчезает, в каталоге сердечко снято', async ({ page, ads }) => {
    // Arrange
    const ad = await ads.create(uniqueTitle('FavDelete'));
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);
    await catalog.open();
    await addToFavorites(catalog, ad.title);
    await favorites.open();

    // Act
    await favorites.toggleHeart(ad.title);

    // Assert
    await expect(favorites.cards).toHaveCount(0);
    await expect(favorites.emptyMessage).toBeVisible();
    await catalog.open();
    await catalog.search(ad.title);
    await expect(catalog.heartOf(catalog.cardByTitle(ad.title)), 'Сердечко в каталоге').toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('Поиск без совпадений: пусто, после очистки обе карточки возвращаются', async ({ page, ads }) => {
    // Arrange
    const first = await ads.create(uniqueTitle('FavSearchA'));
    const second = await ads.create(uniqueTitle('FavSearchB'));
    const catalog = new CatalogPage(page);
    const favorites = new FavoritesPage(page);
    await catalog.open();
    await addToFavorites(catalog, first.title);
    await addToFavorites(catalog, second.title);
    await favorites.open();

    // Act
    await favorites.search('нет такого слова');

    // Assert
    await expect(favorites.cards).toHaveCount(0);
    await expect(favorites.emptyMessage).toBeVisible();

    // Act
    await favorites.search('');

    // Assert
    await expect(favorites.cards).toHaveCount(2);
    for (const ad of [first, second]) {
      await expect(favorites.heartOf(favorites.cardByTitle(ad.title)), 'Сердечко в избранном').toHaveAttribute(
        'aria-pressed',
        'true',
      );
    }
  });
});
