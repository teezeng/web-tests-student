export function isCreateAdRequest(request) {
  return request.method() === 'POST' && request.url().endsWith('/api/v1/advertisement');
}

export function collectCreateRequests(page) {
  const requests = [];
  page.on('request', (request) => {
    if (isCreateAdRequest(request)) requests.push(request);
  });
  return requests;
}
