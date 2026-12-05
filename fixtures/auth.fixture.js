import { test as base, expect } from '@playwright/test';
import { login, applyAuthToLocalStorage } from '../helpers/auth.js';
import { loadCredentials } from '../configs/environment.js';

export const test = base.extend({
  session: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },
  authedPage: async ({ session, page }, use) => {
    await applyAuthToLocalStorage(page, session);
    await use(page);
  },
});

export { expect };