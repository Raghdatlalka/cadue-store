import cartReducer, {
  addItem,
  increaseItem,
  decreaseItem,
  removeItem,
  clearCart,
} from "./redux/cartSlice";

const product = {
  id: 1,
  name: "Test Flower",
  price: 100,
};

const initialState = { items: [] };

test("Adds a product to the cart", () => {
  const state = cartReducer(initialState, addItem(product));

  expect(state.items).toHaveLength(1);
  expect(state.items[0].quantity).toBe(1);
});

test("Adds the same product twice", () => {
  let state = cartReducer(initialState, addItem(product));
  state = cartReducer(state, addItem(product));

  expect(state.items).toHaveLength(1);
  expect(state.items[0].quantity).toBe(2);
});

test("Increases product quantity", () => {
  let state = cartReducer(initialState, addItem(product));
  state = cartReducer(state, increaseItem(1));

  expect(state.items[0].quantity).toBe(2);
});

test("Decreases product quantity", () => {
  let state = cartReducer(initialState, addItem(product));
  state = cartReducer(state, increaseItem(1));
  state = cartReducer(state, decreaseItem(1));

  expect(state.items[0].quantity).toBe(1);
});

test("Removes product when quantity reaches zero", () => {
  let state = cartReducer(initialState, addItem(product));
  state = cartReducer(state, decreaseItem(1));

  expect(state.items).toHaveLength(0);
});

test("Removes a product from the cart", () => {
  let state = cartReducer(initialState, addItem(product));
  state = cartReducer(state, removeItem(1));

  expect(state.items).toHaveLength(0);
});

test("Clears the cart", () => {
  let state = cartReducer(initialState, addItem(product));
  state = cartReducer(state, clearCart());

  expect(state.items).toHaveLength(0);
});