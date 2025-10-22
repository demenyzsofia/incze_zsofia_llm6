import React from "react";
import { Button } from "./Button";
import { ProductCard } from "./ProductCard";
import { ProductFormDialog } from "./ProductFormDialog";
import { ProductDetailsDialog } from "./ProductDetailsDialog";
import { DeleteProductDialog } from "./DeleteProductDialog";
import { Plus, Search } from "lucide-react";
import { api } from "../api/products";
import type { Product } from "../api/products";
import { addToCart, createCart } from "../api/cart";
import { CartComponent } from "./CartComponent";

export const ProductList: React.FC = () => {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [cartId, setCartId] = React.useState<number | null>(null);

  React.useEffect(() => {
    const init = async () => {
      try {
        // Először inicializáljuk a kosarat
        const cart = await createCart();
        if (!cart || !cart.id) {
          throw new Error("Failed to create cart - invalid response");
        }
        console.log("Cart created successfully:", cart);
        setCartId(cart.id);

        // Ha a kosár sikeresen létrejött, betöltjük a termékeket
        await loadProducts();
      } catch (err) {
        console.error("Error during initialization:", err);
        setTimeout(init, 1000); // Újrapróbálkozás 1 másodperc múlva
      }
    };

    init();
  }, []);

  const loadProducts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await api.products.getAll();
      setProducts(data);
    } catch (err) {
      setError("Failed to load products. Please try again.");
      console.error("Error loading products:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  );
  const [isAddDialogOpen, setIsAddDialogOpen] = React.useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = React.useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);

  const handleAddProduct = async (data: Omit<Product, "id">) => {
    try {
      await api.products.create(data);
      await loadProducts();
      setIsAddDialogOpen(false);
    } catch (err) {
      console.error("Error adding product:", err);
      // You could add error handling UI here
    }
  };

  const handleEditProduct = async (data: Omit<Product, "id">) => {
    if (!selectedProduct) return;
    try {
      await api.products.update(selectedProduct.id, data);
      await loadProducts();
      setIsEditDialogOpen(false);
    } catch (err) {
      console.error("Error updating product:", err);
      // You could add error handling UI here
    }
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;

    try {
      await api.products.delete(selectedProduct.id);
      await loadProducts();
      setIsDeleteDialogOpen(false);
      setSelectedProduct(null);
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  const handleAddToCart = async (productId: number) => {
    if (!cartId) {
      try {
        console.log("Cart not initialized, attempting to create...");
        const cart = await createCart();
        if (!cart || !cart.id) {
          throw new Error("Failed to create cart - invalid response");
        }
        console.log("Cart created successfully:", cart);
        setCartId(cart.id);

        // Most, hogy van kosár ID, próbáljuk meg hozzáadni a terméket
        await addToCart(cart.id, productId);
        await loadProducts(); // Refresh products to update stock
      } catch (err) {
        console.error("Error initializing cart and adding product:", err);
        alert("Failed to initialize cart. Please try again.");
        return;
      }
    } else {
      try {
        await addToCart(cartId, productId);
        await loadProducts(); // Refresh products to update stock
      } catch (err) {
        console.error("Error adding to cart:", err);
        if (err instanceof Error && err.message.includes("Cart not found")) {
          // Ha a kosár nem található, próbáljuk meg újra létrehozni
          setCartId(null);
          handleAddToCart(productId);
        } else {
          alert(
            err instanceof Error ? err.message : "Failed to add item to cart"
          );
        }
      }
    }
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {cartId && <CartComponent cartId={cartId} onCartUpdate={loadProducts} />}
      <h1 className="text-[13.2px] mb-8">Product Management</h1>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#F3F3F5] rounded-sm text-sm"
          />
        </div>

        <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
          Add Product
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <div className="col-span-full text-center py-8 text-muted">
            Loading products...
          </div>
        ) : error ? (
          <div className="col-span-full text-center py-8 text-danger">
            {error}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="col-span-full text-center py-8 text-muted">
            No products found.
          </div>
        ) : (
          filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              {...product}
              onView={() => {
                setSelectedProduct(product);
                setIsDetailsDialogOpen(true);
              }}
              onEdit={() => {
                setSelectedProduct(product);
                setIsEditDialogOpen(true);
              }}
              onDelete={() => {
                setSelectedProduct(product);
                setIsDeleteDialogOpen(true);
              }}
              onAddToCart={() => handleAddToCart(product.id)}
            />
          ))
        )}
      </div>

      <ProductFormDialog
        open={isAddDialogOpen}
        onClose={() => {
          setIsAddDialogOpen(false);
          setSelectedProduct(null);
        }}
        onSubmit={handleAddProduct}
        mode="add"
      />

      {selectedProduct && (
        <>
          <ProductFormDialog
            open={isEditDialogOpen}
            onClose={() => {
              setIsEditDialogOpen(false);
              setSelectedProduct(null);
            }}
            onSubmit={handleEditProduct}
            initialData={selectedProduct}
            mode="edit"
          />

          <ProductDetailsDialog
            open={isDetailsDialogOpen}
            onClose={() => {
              setIsDetailsDialogOpen(false);
              setSelectedProduct(null);
            }}
            product={selectedProduct}
          />

          <DeleteProductDialog
            open={isDeleteDialogOpen}
            onClose={() => {
              setIsDeleteDialogOpen(false);
              setSelectedProduct(null);
            }}
            onConfirm={handleDeleteProduct}
            productName={selectedProduct.name}
          />
        </>
      )}
    </div>
  );
};
