const imagesContext = require.context(
  "../images/graduation",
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

const graduationPrices = [
  180,
  200,
  250,
  300,
  220,
  280,
  200,
  350,
  250,
  300,
  180,
  230,
  270,
  320,
  200,
  250,
  300,
  220,
  280,
  350
];

const graduationProducts = images.map((image, index) => ({
  id: `graduation-${index + 1}`,
  category: "graduation",
  image,
  name: `Graduation Celebration ${index + 1}`,
  price: graduationPrices[index] || 250,
  rating: index % 5 === 0 ? 5.0 : 4.9,
  description:
    "An elegant graduation gift created to celebrate success and achievement.",
  stock: 5 + (index % 10),
  discount: index % 7 === 3 ? 10 : 0
}));

export default graduationProducts;