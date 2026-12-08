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

const isAdEndpoint = (request) => new URL(request.url()).pathname === '/api/v1/advertisement';

export function isUpdateAdRequest(request) {
  return request.method() === 'PUT' && isAdEndpoint(request);
}

export function isDeleteAdRequest(request) {
  return request.method() === 'DELETE' && isAdEndpoint(request);
}

export function isRecordViewRequest(request) {
  return request.method() === 'POST' && new URL(request.url()).pathname === '/api/v1/recently-viewed';
}
