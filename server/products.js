/* ======================================================
   SERVER PRODUCT CATALOG
====================================================== */

const products = [];

/* BABY PRODUCTS */

const babyPrices = [
  150, 180, 200, 220, 250,
  180, 200, 280, 230, 300,
  170, 210, 250, 190, 270,
  220, 300, 200, 240, 280
];

babyPrices.forEach((price, index) => {
  products.push({
    id: `baby-${index + 1}`,
    category: "baby",
    name: `Sweet Baby Gift ${index + 1}`,
    price,
    stock: 5 + (index % 10),
    discount: index % 6 === 3 ? 10 : 0
  });
});

/* CHOCOLATE PRODUCTS */

const chocolatePrices = [
  200, 250, 300, 220, 280,
  250, 320, 200, 300, 270,
  250, 350, 220, 280, 300,
  200, 260, 320, 250, 300
];

chocolatePrices.forEach((price, index) => {
  products.push({
    id: `chocolate-${index + 1}`,
    category: "chocolate",
    name: `Luxury Chocolate Box ${index + 1}`,
    price,
    stock: 5 + (index % 10),
    discount: index % 6 === 2 ? 10 : 0
  });
});

/* FLOWER PRODUCTS */

const flowers = [
  ["Spring Tulip Bouquet", 120, 0, 12],
  ["Colorful Tulip Vase", 135, 0, 10],
  ["Purple Tulip Elegance", 110, 10, 9],
  ["Sunny Garden Bouquet", 145, 0, 15],
  ["Romantic Red Bouquet", 160, 0, 8],
  ["Garden Romance", 150, 5, 11],
  ["Soft Pink Harmony", 125, 0, 14],
  ["Sunshine Bouquet", 140, 0, 10],
  ["Luxury Rose Box", 210, 10, 6],
  ["Blush Flower Basket", 195, 0, 7],
  ["Blue Dream Bouquet", 170, 0, 8],
  ["Peach Romance", 155, 0, 12],
  ["Bridal Blush Bouquet", 190, 0, 5],
  ["Vintage Garden Bouquet", 165, 10, 9],
  ["Pink Love Bouquet", 150, 0, 13],
  ["Peach Blossom Bouquet", 145, 0, 10],
  ["Sweet Rose Garden", 155, 0, 11],
  ["Classic Pink Roses", 180, 5, 8],
  ["Hot Pink Rose Bouquet", 175, 0, 9],
  ["Royal Rose Bouquet", 220, 10, 6],
  ["Lavender Rose Wrap", 160, 0, 8],
  ["Fresh Flower Market Mix", 135, 0, 16],
  ["Pink Garden Collection", 150, 0, 12],
  ["Blooming Garden Mix", 140, 10, 15],
  ["Tulip Garden Selection", 130, 0, 14],
  ["White Blossom Collection", 145, 0, 10],
  ["Flower Shop Favorites", 125, 0, 18],
  ["Celebration Flower Mix", 150, 5, 15],
  ["Premium Seasonal Flowers", 170, 0, 13],
  ["CADEAU Signature Bouquet", 240, 0, 7]
];

flowers.forEach(([name, price, discount, stock], index) => {
  products.push({
    id: String(index + 1),
    category: "flowers",
    name,
    price,
    stock,
    discount
  });
});

/* GIFT PRODUCTS */

const giftPrices = [
  150, 180, 200, 250, 300,
  220, 170, 280, 190, 320,
  240, 160, 210, 260, 300,
  175, 230, 290, 200, 250,
  300
];

giftPrices.forEach((price, index) => {
  products.push({
    id: `gift-${index + 1}`,
    category: "gifts",
    name: `Luxury Gift ${index + 1}`,
    price,
    stock: 5 + (index % 12),
    discount: index % 6 === 2 ? 10 : 0
  });
});

/* GRADUATION PRODUCTS */

const graduationPrices = [
  180, 200, 250, 300, 220,
  280, 200, 350, 250, 300,
  180, 230, 270, 320, 200,
  250, 300, 220, 280, 350
];

graduationPrices.forEach((price, index) => {
  products.push({
    id: `graduation-${index + 1}`,
    category: "graduation",
    name: `Graduation Celebration ${index + 1}`,
    price,
    stock: 5 + (index % 10),
    discount: index % 7 === 3 ? 10 : 0
  });
});

/* FIND PRODUCT BY ID */

const getProductById = (id) => {
  return products.find(
    (product) => String(product.id) === String(id)
  );
};

/* CALCULATE FINAL PRICE */

const getProductPrice = (product) => {
  const price = product.price;
  const discount = product.discount || 0;

  return discount > 0 && discount <= 100
    ? Math.round(price - (price * discount) / 100)
    : price;
};

module.exports = {
  products,
  getProductById,
  getProductPrice
};