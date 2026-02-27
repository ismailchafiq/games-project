import axiosInstance from '../utils/axioslnstance';

const cartService = {
  // Get user's cart
  getCart: async () => {
    try {
      const response = await axiosInstance.get('/cart');
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Failed to fetch cart' };
    }
  },

  // Add item to cart
  addToCart: async (gameId, name, image, price, quantity = 1) => {
    try {
      const response = await axiosInstance.post('/cart/add', {
        gameId,
        name,
        image,
        price,
        quantity
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Failed to add to cart' };
    }
  },

  // Remove item from cart
  removeFromCart: async (gameId) => {
    try {
      const response = await axiosInstance.delete(`/cart/remove/${gameId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Failed to remove from cart' };
    }
  },

  // Update item quantity
  updateQuantity: async (gameId, quantity) => {
    try {
      const response = await axiosInstance.put(`/cart/update/${gameId}`, { quantity });
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Failed to update quantity' };
    }
  },

  // Clear cart
  clearCart: async () => {
    try {
      const response = await axiosInstance.delete('/cart/clear');
      return response.data;
    } catch (error) {
      throw error.response?.data || { success: false, message: 'Failed to clear cart' };
    }
  }
};

export default cartService;
