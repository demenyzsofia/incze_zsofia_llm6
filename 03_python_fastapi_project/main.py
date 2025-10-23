from contextlib import asynccontextmanager
from typing import List, Optional
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from config import settings
from database import Product, Cart, CartItem, create_tables, get_db
from fastapi.middleware.cors import CORSMiddleware

class ProductCreate(BaseModel):
    name: str
    price: float
    stock: int
    description: Optional[str] = None
class ProductEdit(BaseModel):
    name: str
    price: float
    description: Optional[str] = None
    stock: Optional[int] = None


class ProductResponse(BaseModel):
    id: int
    name: str
    price: float
    description: Optional[str] = None  
    stock: int

    class Config:
        from_attributes = True


class CartItemResponse(BaseModel):
    id: int
    product: ProductResponse
    quantity: int

    class Config:
        from_attributes = True


class CartResponse(BaseModel):
    id: int
    items: List[CartItemResponse] = []  # Default to empty list

    class Config:
        from_attributes = True
        
    @classmethod
    def from_db_model(cls, cart: Cart):
        return cls(
            id=cart.id,
            items=[CartItemResponse.from_orm(item) for item in (cart.items or [])]
        )


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_tables()
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)



app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to FastAPI Template"}


@app.post("/products/", response_model=ProductResponse)
async def create_product(product: ProductCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).filter(Product.name == product.name))
    db_product = result.first()

    if db_product:
        raise HTTPException(status_code=400, detail="Product name already registered")

    db_product = Product(name=product.name, price=product.price, stock=product.stock,  description=product.description or "" )
    db.add(db_product)
    await db.commit()
    await db.refresh(db_product)
    return db_product


@app.get("/products/", response_model=List[ProductResponse])
async def get_products(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product))
    products = result.scalars().all()
    return products

@app.get("/products/{product_id}", response_model=ProductResponse)
async def get_product_by_id(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).filter(Product.id == product_id))
    product = result.scalar_one_or_none()

    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")

    return product


@app.put("/products/{product_id}", response_model=ProductResponse)
async def edit_product(
    product_id: int,
    product: ProductEdit,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Product).filter(Product.id == product_id))
    db_product = result.scalar_one_or_none()

    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    existing_name_result = await db.execute(
        select(Product).filter(Product.name == product.name, Product.id != product_id)
    )
    existing_product = existing_name_result.scalar_one_or_none()

    if existing_product:
        raise HTTPException(status_code=400, detail="Product name already registered")

    db_product.name = product.name
    db_product.price = product.price
    db_product.description = product.description
    db_product.stock = product.stock

    await db.commit()
    await db.refresh(db_product)
    return db_product


@app.delete("/products/{product_id}")
async def delete_product(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).filter(Product.id == product_id))
    db_product = result.scalar_one_or_none()

    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")

    await db.delete(db_product)
    await db.commit()
    return {"message": f"Product with id {product_id} deleted successfully"}


@app.post("/cart/", response_model=CartResponse)
async def create_cart(db: AsyncSession = Depends(get_db)):
    try:
        print("Starting cart creation...")
        cart = Cart()
        print(f"Cart instance created: {cart}")
        
        print("Adding cart to session...")
        db.add(cart)
        print("Committing transaction...")
        await db.commit()
        print("Refreshing cart instance...")
        await db.refresh(cart)
        
        print(f"Cart created successfully - ID: {cart.id}, Items: {cart.items}")
        
        # Explicitly create the response
        response = {
            "id": cart.id,
            "items": []
        }
        print(f"Returning response: {response}")
        return response
        
    except Exception as e:
        print(f"Error during cart creation: {type(e).__name__}: {str(e)}")
        import traceback
        print("Full traceback:")
        print(traceback.format_exc())
        await db.rollback()
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to create cart: {type(e).__name__}: {str(e)}"
        )


@app.get("/cart/{cart_id}", response_model=CartResponse)
async def get_cart(cart_id: int, db: AsyncSession = Depends(get_db)):
    try:
        # Use joinedload to eager load related items and products
        stmt = select(Cart).options(
            joinedload(Cart.items).joinedload(CartItem.product)
        ).filter(Cart.id == cart_id)
        
        result = await db.execute(stmt)
        cart = result.unique().scalar_one_or_none()
        
        if cart is None:
            raise HTTPException(status_code=404, detail="Cart not found")
        
        print(f"Fetched cart {cart_id} with {len(cart.items)} items")
        return cart
        
    except Exception as e:
        print(f"Error fetching cart: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error fetching cart: {str(e)}")


@app.post("/cart/{cart_id}/items/{product_id}")
async def add_to_cart(cart_id: int, product_id: int, db: AsyncSession = Depends(get_db)):
    try:
        print(f"Adding product {product_id} to cart {cart_id}")
        
        # Check if cart exists with eager loading of items and products
        cart_stmt = select(Cart).options(
            joinedload(Cart.items).joinedload(CartItem.product)
        ).filter(Cart.id == cart_id)
        cart_result = await db.execute(cart_stmt)
        cart = cart_result.unique().scalar_one_or_none()
        
        if not cart:
            raise HTTPException(status_code=404, detail="Cart not found")
            
        # Check if product exists and has stock
        product_result = await db.execute(select(Product).filter(Product.id == product_id))
        product = product_result.scalar_one_or_none()
        
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        if product.stock <= 0:
            raise HTTPException(status_code=400, detail="Product out of stock")

        print(f"Found product: {product.name}, stock: {product.stock}")

        # Check if item already in cart
        cart_item_result = await db.execute(
            select(CartItem).filter(
                CartItem.cart_id == cart_id,
                CartItem.product_id == product_id
            )
        )
        cart_item = cart_item_result.scalar_one_or_none()

        if cart_item:
            print(f"Product already in cart, current quantity: {cart_item.quantity}")
            if product.stock < 1:
                raise HTTPException(status_code=400, detail="Not enough stock to add more of this item")
            cart_item.quantity += 1
            print(f"Increased quantity to: {cart_item.quantity}")
        else:
            print("Adding new item to cart")
            cart_item = CartItem(cart_id=cart_id, product_id=product_id, quantity=1)
            db.add(cart_item)

        # Decrease product stock
        product.stock -= 1
        print(f"Decreased product stock to: {product.stock}")
        
        await db.commit()
        
        # Return the updated cart with all related data
        updated_cart = await get_cart(cart_id, db)
        print(f"Returning updated cart: {updated_cart}")
        return updated_cart
        
    except Exception as e:
        print(f"Error adding to cart: {str(e)}")
        await db.rollback()
        raise()
    
    # Return the updated cart information
    return await get_cart(cart_id, db)


@app.delete("/cart/{cart_id}/items/{product_id}")
async def remove_from_cart(cart_id: int, product_id: int, db: AsyncSession = Depends(get_db)):
    # Find cart item
    cart_item_result = await db.execute(
        select(CartItem).filter(
            CartItem.cart_id == cart_id,
            CartItem.product_id == product_id
        )
    )
    cart_item = cart_item_result.scalar_one_or_none()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Item not found in cart")

    # Restore product stock
    product_result = await db.execute(select(Product).filter(Product.id == product_id))
    product = product_result.scalar_one_or_none()
    if product:
        product.stock += cart_item.quantity

    # Remove item from cart
    await db.delete(cart_item)
    await db.commit()
    
    return {"message": "Item removed from cart"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
