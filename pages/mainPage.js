import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');

    this.profileMenuItem = page.getByRole('link', { name: 'Профиль и настройки' });
    this.myAdsMenuItem = page.locator('[data-marker="my-ads-dropdown-link"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileMenuItem.click();
  }

  async openMyAds() {
    await this.userMenuButton.click();
    await this.myAdsMenuItem.click();
  }
}
