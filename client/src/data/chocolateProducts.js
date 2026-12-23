const imagesContext = require.context(
  "../images/chocolates",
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

const chocolatePrices = [
  200,
  250,
  300,
  220,
  280,
  250,
  320,
  200,
  300,
  270,
  250,
  350,
  220,
  280,
  300,
  200,
  260,
  320,
  250,
  300
];

const chocolateProducts = images.map((image, index) => ({
  id: `chocolate-${index + 1}`,
  category: "chocolate",
  image,
  name: `Luxury Chocolate Box ${index + 1}`,
  price: chocolatePrices[index] || 250,
  rating: index % 5 === 0 ? 5.0 : 4.8,
  description:
    "Premium chocolates beautifully arranged for a sweet and luxurious gift.",
  stock: 5 + (index % 10),
  discount: index % 6 === 2 ? 10 : 0
}));

export default chocolateProducts;