const imagesContext = require.context(
  "../images/baby",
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

const babyPrices = [
  150,
  180,
  200,
  220,
  250,
  180,
  200,
  280,
  230,
  300,
  170,
  210,
  250,
  190,
  270,
  220,
  300,
  200,
  240,
  280
];

const babyProducts = images.map((image, index) => ({
  id: `baby-${index + 1}`,
  category: "baby",
  image,
  name: `Sweet Baby Gift ${index + 1}`,
  price: babyPrices[index] || 220,
  rating: index % 5 === 0 ? 5.0 : 4.8,
  description:
    "A sweet and thoughtful gift created to welcome the new baby.",
  stock: 5 + (index % 10),
  discount: index % 6 === 3 ? 10 : 0
}));

export default babyProducts;