import { test as authTest, expect } from './auth.fixture.js';
import { createAd, deleteOwnAd } from '../helpers/api.js';

export const test = authTest.extend({
  ads: async ({ request, session }, use) => {
    const ids = [];

    await use({
      async create(title) {
        const ad = await createAd(request, session.token, title);
        ids.push(ad.id);
        return ad;
      },
      track(id) {
        ids.push(id);
      },
    });

    for (const id of ids) {
      await deleteOwnAd(request, session, id);
    }
  },
});

export { expect };
