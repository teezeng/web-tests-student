import fs from 'node:fs';
import { PHOTO_PATH } from './data.js';

const authHeaders = (token) => ({ Authorization: `Bearer ${token}` });

export async function createAd(request, token, title) {
  const res = await request.post('/api/v1/advertisement', {
    headers: authHeaders(token),
    multipart: {
      title,
      description: `Описание ${title}`,
      price: '100',
      quantity: '1',
      photos: { name: 'test-photo.png', mimeType: 'image/png', buffer: fs.readFileSync(PHOTO_PATH) },
    },
  });
  if (res.status() !== 201) {
    throw new Error(`Не удалось создать объявление: ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

export async function deleteOwnAd(request, { token, user }, id) {
  const res = await request.get('/api/v1/advertisement', { params: { id } });
  if (!res.ok()) throw new Error(`Не удалось прочитать объявление ${id}: ${res.status()}`);
  const ad = await res.json();
  if (ad.user_id !== user.id) {
    throw new Error(`Объявление ${id} чужое, удаление отменено`);
  }
  const deleted = await request.delete('/api/v1/advertisement', {
    headers: authHeaders(token),
    params: { id },
  });
  if (deleted.status() !== 204) {
    throw new Error(`Не удалось удалить объявление ${id}: ${deleted.status()}`);
  }
}
