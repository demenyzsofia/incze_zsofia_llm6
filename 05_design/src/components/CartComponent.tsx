import { useState, useEffect } from "react";
import { type Cart, type CartItem, getCart, removeFromCart } from "../api/cart";

interface CartComponentProps {
  cartId: number;
  onCartUpdate?: () => void;
}

export const CartComponent = ({ cartId, onCartUpdate }: CartComponentProps) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const fetchCart = async () => {
    try {
      const cartData = await getCart(cartId);
      setCart(cartData);
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    }
  };

  useEffect(() => {
    fetchCart();
    // Rendszeres frissítés minden 2 másodpercben
    const interval = setInterval(fetchCart, 2000);
    return () => clearInterval(interval);
  }, [cartId]);

  const handleRemoveItem = async (productId: number) => {
    try {
      await removeFromCart(cartId, productId);
      await fetchCart();
      onCartUpdate?.();
    } catch (error) {
      console.error("Failed to remove item from cart:", error);
    }
  };

  const totalItems =
    cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const totalPrice =
    cart?.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    ) || 0;

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-green-600 text-white px-4 py-3 rounded-full shadow-lg hover:bg-green-700 transition-colors flex items-center gap-2"
      >
        <span className="text-lg">🛒</span>
        <span className="font-medium text-sm bg-white text-green-600 px-2 py-0.5 rounded-full">
          {totalItems}
        </span>
      </button>

      {isOpen && cart && (
        <div className="absolute bottom-16 left-0 w-96 bg-white rounded-lg shadow-xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">
            Shopping Cart
          </h3>
          {cart.items.length === 0 ? (
            <p className="text-gray-500">Your cart is empty</p>
          ) : (
            <>
              <div className="space-y-3 max-h-60 overflow-auto">
                {cart.items.map((item: CartItem) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center bg-gray-50 p-2 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">
                        {item.product.name}
                      </p>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-green-600 font-semibold">
                          ${item.product.price}
                        </span>
                        <span className="text-gray-400">×</span>
                        <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded">
                          {item.quantity}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.product.id)}
                      className="ml-2 p-1 hover:bg-red-100 rounded-full text-red-500 hover:text-red-700 transition-colors"
                    >
                      <span className="text-xl">×</span>
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between font-semibold">
                  <span>Total:</span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
