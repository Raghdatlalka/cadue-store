const imagesContext = require.context(
  "../images/gifts",
  false,
  /\.(png|jpe?g|webp)$/i
);

const images = imagesContext
  .keys()
  .sort((a, b) => {
    const aNum = parseInt(a.match(/\d+/)?.[0] || 0);
    const bNum = parseInt(b.match(/\d+/)?.[0] || 0);
    return aNum - bNum;
  })
  .map((key) => imagesContext(key));

const giftPrices = [
  150,
  180,
  200,
  250,
  300,
  220,
  170,
  280,
  190,
  320,
  240,
  160,
  210,
  260,
  300,
  175,
  230,
  290,
  200,
  250,
  300
];

const giftsProducts = images.map((image, index) => ({
  id: `gift-${index + 1}`,
  category: "gifts",
  image,
  name: `Luxury Gift ${index + 1}`,
  price: giftPrices[index] || 220,
  rating: index % 5 === 0 ? 5.0 : 4.8,
  description:
    "An elegant gift selected with care for every special occasion.",
  stock: 5 + (index % 12),
  discount: index % 6 === 2 ? 10 : 0
}));

export default giftsProducts;