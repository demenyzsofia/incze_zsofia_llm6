import axios from "axios";

export const API_BASE_URL = "http://localhost:8001";

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
}

export interface CreateProductDTO {
  name: string;
  description: string;
  price: number;
  stock: number;
}

export const api = {
  products: {
    getAll: async (): Promise<Product[]> => {
      const response = await axios.get(`${API_BASE_URL}/products`);
      return response.data;
    },

    getById: async (id: number): Promise<Product> => {
      const response = await axios.get(`${API_BASE_URL}/products/${id}`);
      return response.data;
    },

    create: async (product: CreateProductDTO): Promise<Product> => {
      const response = await axios.post(`${API_BASE_URL}/products`, product);
      return response.data;
    },

    update: async (id: number, product: CreateProductDTO): Promise<Product> => {
      const response = await axios.put(
        `${API_BASE_URL}/products/${id}`,
        product
      );
      return response.data;
    },

    delete: async (id: number): Promise<void> => {
      await axios.delete(`${API_BASE_URL}/products/${id}`);
    },
  },
};
