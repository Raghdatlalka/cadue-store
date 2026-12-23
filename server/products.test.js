const { test } = require("node:test");
const assert = require("node:assert/strict");

const { getProductById, getProductPrice } = require("./products");

test("Price without discount", () => {
  assert.equal(getProductPrice({ price: 200, discount: 0 }), 200);
});

test("Price with 10% discount", () => {
  assert.equal(getProductPrice({ price: 200, discount: 10 }), 180);
});

test("Invalid discount", () => {
  assert.equal(getProductPrice({ price: 200, discount: 110 }), 200);
});

test("Find existing product", () => {
  assert.equal(getProductById("gift-1").price, 150);
});

test("Product does not exist", () => {
  assert.equal(getProductById("unknown"), undefined);
});