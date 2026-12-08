import { useState, type FormEvent } from 'react';
import { createProduct } from './api';

type ProductFormProps = {
  // Вызывается после успешного сохранения, чтобы обновить список товаров
  onCreated: () => void | Promise<void>;
};

function ProductForm({ onCreated }: ProductFormProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSuccess(false);

    const trimmedName = name.trim();
    const priceValue = Number(price);

    if (!trimmedName) {
      setError('Введите название товара');
      return;
    }

    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      setError('Цена должна быть числом больше 0');
      return;
    }

    setIsSubmitting(true);

    try {
      await createProduct({ name: trimmedName, price: priceValue });
      setName('');
      setPrice('');
      setIsSuccess(true);
      await onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось добавить товар');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <label className="product-form__field">
        Название
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Например, Наушники"
          maxLength={255}
          disabled={isSubmitting}
          required
        />
      </label>

      <label className="product-form__field">
        Цена, ₽
        <input
          type="number"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          placeholder="1990"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          disabled={isSubmitting}
          required
        />
      </label>

      <button className="product-form__submit" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Сохраняем…' : 'Добавить товар'}
      </button>

      {error && <p className="form-message form-message--error">{error}</p>}
      {isSuccess && <p className="form-message form-message--success">Товар добавлен</p>}
    </form>
  );
}

export default ProductForm;
