from decimal import Decimal
from typing import Optional

from fastapi import FastAPI, HTTPException
import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI()

# Значения по умолчанию для полей, которые фронтенд пока не передаёт
DEFAULT_SELLER_ID = 1
DEFAULT_CATEGORY_ID = 1


class ProductCreate(BaseModel):
    """Данные, которые приходят от формы на фронтенде."""

    name: str = Field(..., min_length=1, max_length=255, description="Название товара")
    price: Decimal = Field(..., gt=0, description="Цена товара, должна быть больше 0")


class ProductOut(BaseModel):
    """Товар в том виде, в котором его получает фронтенд."""

    id: int
    name: str
    price: Decimal
    rating_avg: Optional[Decimal] = None

# Разрешаем React-приложению делать запросы к нашему API (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Функция подключения к базе (порт 5433, как у вас в Docker)
def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        port="5433",
        dbname="marketplace",
        user="stepik",
        password="stepik_pass",
        cursor_factory=RealDictCursor
    )

@app.get("/products", response_model=list[ProductOut])
def get_products():
    conn = get_db_connection()
    cur = conn.cursor()
    # ORDER BY id DESC, чтобы только что добавленный товар был виден в списке
    cur.execute(
        "SELECT id, name, price, rating_avg FROM products ORDER BY id DESC LIMIT 10;"
    )
    products = cur.fetchall()
    cur.close()
    conn.close()
    return products


@app.post("/products", response_model=ProductOut, status_code=201)
def create_product(product: ProductCreate):
    conn = None
    cur = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO products (name, price, seller_id, category_id)
            VALUES (%s, %s, %s, %s)
            RETURNING id, name, price, rating_avg;
            """,
            (
                product.name.strip(),
                product.price,
                DEFAULT_SELLER_ID,
                DEFAULT_CATEGORY_ID,
            ),
        )
        created = cur.fetchone()
        conn.commit()
        return created
    except psycopg2.Error as exc:
        # Откатываем транзакцию, чтобы соединение не осталось в сломанном состоянии
        if conn is not None:
            conn.rollback()
        raise HTTPException(
            status_code=500,
            detail="Не удалось сохранить товар в базе данных",
        ) from exc
    finally:
        if cur is not None:
            cur.close()
        if conn is not None:
            conn.close()