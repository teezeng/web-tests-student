import { test, expect } from '../../fixtures/viewed.fixture.js';
import { AdPage } from '../../pages/adPage.js';
import { RecentlyViewedPage } from '../../pages/recentlyViewedPage.js';
import { uniqueTitle } from '../../helpers/data.js';
import { getViewedIds } from '../../helpers/api.js';

async function createAds(ads, prefix, count) {
  const created = [];
  for (let i = 1; i <= count; i++) {
    created.push(await ads.create(uniqueTitle(`${prefix}${i}`)));
  }
  return created;
}

test.describe('Недавно просмотренные', () => {
  test('Шестое объявление: появляется первым, самое старое исчезает, остаётся пять', async ({
    authedPage: page,
    ads,
    viewed,
  }) => {
    // Arrange: в истории пять объявлений, просмотренных по очереди 1 -> 5
    const [first, second, third, fourth, fifth, sixth] = await createAds(ads, 'ViewedLimit', 6);
    await viewed.record(first.id, second.id, third.id, fourth.id, fifth.id);
    const adPage = new AdPage(page);
    const history = new RecentlyViewedPage(page);

    // Act: открываем шестое объявление через UI
    await adPage.open(sixth.id);
    await expect(adPage.title).toHaveText(sixth.title);

    // Assert: запись просмотра может прийти с задержкой, поэтому перезагружаем историю до совпадения
    await expect(async () => {
      await history.open();
      expect(await history.orderedIds(), 'ID объявлений в истории (сначала новые)').toEqual([
        sixth.id,
        fifth.id,
        fourth.id,
        third.id,
        second.id,
      ]);
    }).toPass({ timeout: 15_000 });
  });

  test('Сортировка: "Сначала новые" даёт В -> Б -> А, "Сначала старые" даёт А -> Б -> В', async ({
    authedPage: page,
    ads,
    viewed,
  }) => {
    test.fail(true, 'сортировка не сохраняет порядок');

    // Arrange: просмотрены А, Б, В именно в таком порядке
    const [a, b, c] = await createAds(ads, 'ViewedSort', 3);
    await viewed.record(a.id, b.id, c.id);
    const history = new RecentlyViewedPage(page);
    await history.open();

    // Assert: по умолчанию сначала новые
    await expect
      .poll(() => history.orderedIds(), { message: 'Порядок "Сначала новые"', timeout: 5_000 })
      .toEqual([c.id, b.id, a.id]);

    // Act
    await history.sortBy('Сначала старые');

    // Assert
    await expect
      .poll(() => history.orderedIds(), { message: 'Порядок "Сначала старые"', timeout: 5_000 })
      .toEqual([a.id, b.id, c.id]);
  });

  test('Очистка истории: карточки исчезают, видна заглушка, история пуста в API', async ({
    authedPage: page,
    request,
    session,
    ads,
    viewed,
  }) => {
    // Arrange
    const [a, b] = await createAds(ads, 'ViewedClear', 2);
    await viewed.record(a.id, b.id);
    const history = new RecentlyViewedPage(page);
    await history.open();
    await expect(history.cards).toHaveCount(2);

    // Act
    await history.clear();

    // Assert
    await expect(history.cards).toHaveCount(0);
    await expect(history.emptyMessage).toBeVisible();
    await expect(history.toAdsButton).toBeVisible();
    expect(await getViewedIds(request, session.token), 'История просмотров в API').toEqual([]);
  });
});