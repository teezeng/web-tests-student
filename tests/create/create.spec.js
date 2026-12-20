import { test, expect } from '../../fixtures/ads.fixture.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { MyAdsPage } from '../../pages/myAdsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdPage } from '../../pages/adPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { PHOTO_PATH, uniqueTitle } from '../../helpers/data.js';
import { collectCreateRequests, isCreateAdRequest } from '../../helpers/network.js';

test.describe('Создание объявления', () => {
  test('Публикация: объявление есть в "Мои объявления", в поиске и открывается с верными данными', async ({
    authedPage: page,
    ads,
  }) => {
    // Arrange
    const ad = {
      title: uniqueTitle('Create'),
      description: 'Описание для теста публикации',
      price: 1234,
      quantity: 3,
      photo: PHOTO_PATH,
    };
    const createAdPage = new CreateAdPage(page);
    const mainPage = new MainPage(page);
    const myAds = new MyAdsPage(page);
    const catalog = new CatalogPage(page);
    const adPage = new AdPage(page);
    await createAdPage.open();
    await createAdPage.fill(ad);

    // Act
    const creation = page.waitForResponse((response) => isCreateAdRequest(response.request()));
    await createAdPage.submit();
    const { id } = await (await creation).json();
    ads.track(id);

    // Assert: "Мои объявления"
    await mainPage.openMyAds();
    await expect(myAds.cardByTitle(ad.title), 'Объявление в "Мои объявления"').toBeVisible();

    // Assert: поиск в каталоге
    await catalog.open();
    await catalog.search(ad.title);
    await expect(catalog.cardByTitle(ad.title), 'Карточка в выдаче поиска').toBeVisible();

    // Assert: страница объявления
    await catalog.openCard(ad.title);
    await expect(adPage.title).toHaveText(ad.title);
    await expect(adPage.description).toHaveText(ad.description);
    await expect(adPage.price).toHaveText('1 234 ₽');
    await expect(adPage.quantity).toHaveText(`В наличии ${ad.quantity} шт.`);
    await expect(adPage.photo(ad.title), 'Фотография объявления').toBeVisible();
  });

  test('Пустая форма: три ошибки, форма остается открытой', async ({ authedPage: page }) => {
    // Arrange
    const createAdPage = new CreateAdPage(page);
    await createAdPage.open();

    // Act
    await createAdPage.submit();

    // Assert
    await expect(createAdPage.titleError).toHaveText('Введите название объявления');
    await expect(createAdPage.descriptionError).toHaveText('Добавьте описание');
    await expect(createAdPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
    await expect(page).toHaveURL(/\/advertisements\/create$/);
  });

  test('Цена выше максимума: ошибка, значения сохранены, запрос не отправлен', async ({
    authedPage: page,
  }) => {
    // Arrange
    const ad = {
      title: uniqueTitle('Price'),
      description: 'Описание для теста цены',
      price: 1000001,
      quantity: 3,
      photo: PHOTO_PATH,
    };
    const createAdPage = new CreateAdPage(page);
    const createRequests = collectCreateRequests(page);
    await createAdPage.open();
    await createAdPage.fill(ad);

    // Act
    await createAdPage.submit();

    // Assert
    await expect(createAdPage.priceError).toBeVisible();
    await expect(createAdPage.titleInput).toHaveValue(ad.title);
    await expect(createAdPage.descriptionInput).toHaveValue(ad.description);
    await expect(createAdPage.priceInput).toHaveValue(/^1\s?000\s?001$/);
    await expect(createAdPage.quantityInput).toHaveValue(String(ad.quantity)); 
    expect(createRequests, 'Запрос создания не должен отправляться').toHaveLength(0);
  });

  test('Количество выше максимума: ошибка, значения сохранены, запрос не отправлен', async ({
    authedPage: page,
  }) => {
    // Arrange
    const ad = {
      title: uniqueTitle('Quantity'),
      description: 'Описание для теста количества',
      price: 1234,
      quantity: 101,
      photo: PHOTO_PATH,
    };
    const createAdPage = new CreateAdPage(page);
    const createRequests = collectCreateRequests(page);
    await createAdPage.open();
    await createAdPage.fill(ad);

    // Act
    await createAdPage.submit();

    // Assert
    await expect(createAdPage.quantityError).toBeVisible();
    await expect(createAdPage.titleInput).toHaveValue(ad.title);
    await expect(createAdPage.descriptionInput).toHaveValue(ad.description);
    await expect(createAdPage.priceInput).toHaveValue(/^1\s?234$/);
    await expect(createAdPage.quantityInput).toHaveValue('101');
    expect(createRequests, 'Запрос создания не должен отправляться').toHaveLength(0);
  });

  test('Гость: /advertisements/create переводит на вход', async ({ page }) => {
    // Arrange
    const createAdPage = new CreateAdPage(page);
    const login = new LoginPopupPage(page);

    // Act
    await createAdPage.open();

    // Assert
    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(login.heading).toBeVisible();
  });
});
