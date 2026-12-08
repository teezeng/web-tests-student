import { test as adsTest, expect } from './ads.fixture.js';
import { recordView, clearViewedHistory } from '../helpers/api.js';

export const test = adsTest.extend({
  viewed: async ({ request, session }, use) => {
    await clearViewedHistory(request, session.token);

    await use({
      async record(...ids) {
        for (const id of ids) {
          await recordView(request, session.token, id);
        }
      },
    });

    await clearViewedHistory(request, session.token);
  },
});

export { expect };
