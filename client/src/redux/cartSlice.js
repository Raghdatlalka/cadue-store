import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",

  initialState: {
    items: [],
  },

  reducers: {
    addItem: (state, action) => {
      const product = action.payload;

      const productId =
        product.id || product.name || product.title;

      const existingItem = state.items.find(
        (item) => item.cartId === productId
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          ...product,
          cartId: productId,
          quantity: 1,
        });
      }
    },

    increaseItem: (state, action) => {
      const item = state.items.find(
        (item) => item.cartId === action.payload
      );

      if (item) {
        item.quantity += 1;
      }
    },

    decreaseItem: (state, action) => {
      const item = state.items.find(
        (item) => item.cartId === action.payload
      );

      if (item) {
        item.quantity -= 1;
      }

      state.items = state.items.filter(
        (item) => item.quantity > 0
      );
    },

    removeItem: (state, action) => {
      state.items = state.items.filter(
        (item) => item.cartId !== action.payload
      );
    },

    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const {
  addItem,
  increaseItem,
  decreaseItem,
  removeItem,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;