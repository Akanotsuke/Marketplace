import { useCallback, useEffect, useState } from 'react';
import './App.css';
import { fetchProducts, type Product } from './api';
import ProductForm from './ProductForm';

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Переиспользуемая загрузка: вызывается при старте и после добавления товара
  const loadProducts = useCallback(async () => {
    setError(null);

    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить товары');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
      <h1>🛒 ВсёМаркет</h1>
      <p>Данные загружены из PostgreSQL через FastAPI</p>

      <ProductForm onCreated={loadProducts} />

      {isLoading && <p>Загрузка товаров…</p>}
      {error && <p className="form-message form-message--error">{error}</p>}

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {products.map((p) => (
          <li
            key={p.id}
            style={{
              border: '1px solid #ccc',
              padding: '10px',
              marginBottom: '10px',
              borderRadius: '5px',
            }}
          >
            <strong>{p.name}</strong> <br />
            Цена: {p.price} ₽ <br />
            <span style={{ fontSize: '12px', color: 'gray' }}>
              Рейтинг: {p.rating_avg ?? '—'}
            </span>
          </li>
        ))}
      </ul>

      {!isLoading && !error && products.length === 0 && <p>Товаров пока нет</p>}
    </div>
  );
}

export default App;
