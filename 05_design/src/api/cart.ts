import { API_BASE_URL } from "./products";

export interface CartItem {
  id: number;
  product: {
    id: number;
    name: string;
    price: number;
    description?: string;
    stock: number;
  };
  quantity: number;
}

export interface Cart {
  id: number;
  items: CartItem[];
}

export const createCart = async (): Promise<Cart> => {
  try {
    console.log("Creating cart...");
    const response = await fetch(`${API_BASE_URL}/cart/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    console.log("Response status:", response.status);
    const responseText = await response.text();
    console.log("Raw response:", responseText);

    if (!response.ok) {
      console.error("Server response:", responseText);
      throw new Error(
        `Failed to create cart: ${response.status} ${response.statusText}`
      );
    }

    try {
      const data = JSON.parse(responseText);
      console.log("Cart data parsed:", data);

      if (!data.id || !Array.isArray(data.items)) {
        console.error("Invalid cart data structure:", data);
        throw new Error("Invalid cart data received from server");
      }

      return data;
    } catch (parseError) {
      console.error("Error parsing cart data:", parseError);
      throw new Error("Invalid JSON response from server");
    }
  } catch (error) {
    console.error("Error in createCart:", error);
    throw error;
  }
};

export const getCart = async (cartId: number): Promise<Cart> => {
  const response = await fetch(`${API_BASE_URL}/cart/${cartId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch cart");
  }

  return response.json();
};

export const addToCart = async (
  cartId: number,
  productId: number
): Promise<void> => {
  try {
    console.log(`Adding product ${productId} to cart ${cartId}...`);
    const response = await fetch(
      `${API_BASE_URL}/cart/${cartId}/items/${productId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
      }
    );

    console.log("Add to cart response status:", response.status);
    const responseText = await response.text();
    console.log("Add to cart response:", responseText);

    if (!response.ok) {
      throw new Error(`Failed to add item to cart: ${response.status} ${response.statusText}\nResponse: ${responseText}`);
    }
  } catch (error) {
    console.error("Error adding to cart:", error);
    throw error;
  }
};

export const removeFromCart = async (
  cartId: number,
  productId: number
): Promise<void> => {
  const response = await fetch(
    `${API_BASE_URL}/cart/${cartId}/items/${productId}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to remove item from cart");
  }
};
