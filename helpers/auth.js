export async function login(request, credentials) {
  const res = await request.post('/api/v1/auth/login', {
    data: { email: credentials.email, password: credentials.password },
  });
  if (!res.ok()) {
    throw new Error('Ошибка входа: ' + res.status());
  }
  return res.json();
}

export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ token, user }) => {
    try {
      window.localStorage.setItem('auth_token', token);
      window.localStorage.setItem('auth_user', JSON.stringify(user));
      window.localStorage.setItem(
        'auth-storage',
        JSON.stringify({ state: { user, token }, version: 0 }),
      );
    } catch {
    }
  }, auth);
}