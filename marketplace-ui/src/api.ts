// Единая точка настройки адреса бэкенда
export const API_URL = 'http://127.0.0.1:8000';

export type Product = {
  id: number;
  name: string;
  // PostgreSQL numeric приходит в JSON строкой
  price: string;
  rating_avg: string | null;
};

export type ProductCreate = {
  name: string;
  price: number;
};

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`);

  if (!response.ok) {
    throw new Error(`Не удалось загрузить товары (код ${response.status})`);
  }

  return response.json() as Promise<Product[]>;
}

export async function createProduct(payload: ProductCreate): Promise<Product> {
  const response = await fetch(`${API_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response));
  }

  return response.json() as Promise<Product>;
}

// FastAPI кладёт текст ошибки в поле detail: строку или массив ошибок валидации
async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();

    if (data && typeof data === 'object' && 'detail' in data) {
      const detail = (data as { detail: unknown }).detail;

      if (typeof detail === 'string') {
        return detail;
      }

      if (Array.isArray(detail)) {
        const messages = detail
          .map((item) =>
            item && typeof item === 'object' && 'msg' in item
              ? String((item as { msg: unknown }).msg)
              : ''
          )
          .filter(Boolean);

        if (messages.length > 0) {
          return messages.join('; ');
        }
      }
    }
  } catch {
    // Тело ответа не JSON — вернём сообщение по умолчанию
  }

  return `Ошибка запроса (код ${response.status})`;
}
