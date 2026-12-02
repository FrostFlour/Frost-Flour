
export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');


export async function apiFetch(path, options = {}) {
  const { body, headers, ...rest } = options;
  const isFormData = body instanceof FormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...rest,
    headers: isFormData || body === undefined ? headers : { 'Content-Type': 'application/json', ...headers },
    body: isFormData || body === undefined ? body : JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data;
}
