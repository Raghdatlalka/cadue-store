// src/data/flowersProducts.js

const flowerImagesContext = require.context(
  "../images/flowers",
  false,
  /\.(png|jpe?g|webp)$/i
);

const flowerImages = flowerImagesContext
  .keys()
  .sort((a, b) => {
    const numA = parseInt(a.match(/\d+/)?.[0] || 0);
    const numB = parseInt(b.match(/\d+/)?.[0] || 0);
    return numA - numB;
  })
  .map((key) => flowerImagesContext(key));

const flowersProducts = [
  {
    name: "Spring Tulip Bouquet",
    price: 120,
    rating: 4.9,
    description: "Colorful tulips arranged in a soft elegant bouquet.",
    stock: 12,
    discount: 0
  },
  {
    name: "Colorful Tulip Vase",
    price: 135,
    rating: 4.8,
    description: "Fresh colorful tulips beautifully arranged in a vase.",
    stock: 10,
    discount: 0
  },
  {
    name: "Purple Tulip Elegance",
    price: 110,
    rating: 4.7,
    description: "Elegant purple tulips for a simple and graceful gift.",
    stock: 9,
    discount: 10
  },
  {
    name: "Sunny Garden Bouquet",
    price: 145,
    rating: 4.9,
    description: "A bright mixed bouquet inspired by a blooming garden.",
    stock: 15,
    discount: 0
  },
  {
    name: "Romantic Red Bouquet",
    price: 160,
    rating: 5.0,
    description: "A romantic arrangement of rich red flowers.",
    stock: 8,
    discount: 0
  },
  {
    name: "Garden Romance",
    price: 150,
    rating: 4.8,
    description: "A charming combination of roses and seasonal flowers.",
    stock: 11,
    discount: 5
  },
  {
    name: "Soft Pink Harmony",
    price: 125,
    rating: 4.7,
    description: "Soft pink flowers designed for delicate occasions.",
    stock: 14,
    discount: 0
  },
  {
    name: "Sunshine Bouquet",
    price: 140,
    rating: 4.9,
    description: "Bright flowers full of warmth and cheerful colors.",
    stock: 10,
    discount: 0
  },
  {
    name: "Luxury Rose Box",
    price: 210,
    rating: 5.0,
    description: "Premium roses presented in an elegant luxury box.",
    stock: 6,
    discount: 10
  },
  {
    name: "Blush Flower Basket",
    price: 195,
    rating: 4.9,
    description: "A beautiful flower basket in soft blush tones.",
    stock: 7,
    discount: 0
  },
  {
    name: "Blue Dream Bouquet",
    price: 170,
    rating: 4.8,
    description: "A unique blue-inspired floral arrangement.",
    stock: 8,
    discount: 0
  },
  {
    name: "Peach Romance",
    price: 155,
    rating: 4.9,
    description: "Peach and cream flowers in a romantic arrangement.",
    stock: 12,
    discount: 0
  },
  {
    name: "Bridal Blush Bouquet",
    price: 190,
    rating: 4.9,
    description: "Elegant blush flowers inspired by bridal bouquets.",
    stock: 5,
    discount: 0
  },
  {
    name: "Vintage Garden Bouquet",
    price: 165,
    rating: 4.8,
    description: "A luxurious bouquet with soft vintage garden colors.",
    stock: 9,
    discount: 10
  },
  {
    name: "Pink Love Bouquet",
    price: 150,
    rating: 4.9,
    description: "Beautiful pink flowers wrapped with love.",
    stock: 13,
    discount: 0
  },
  {
    name: "Peach Blossom Bouquet",
    price: 145,
    rating: 4.7,
    description: "Fresh peach flowers with elegant natural greenery.",
    stock: 10,
    discount: 0
  },
  {
    name: "Sweet Rose Garden",
    price: 155,
    rating: 4.8,
    description: "A sweet mix of roses with charming garden flowers.",
    stock: 11,
    discount: 0
  },
  {
    name: "Classic Pink Roses",
    price: 180,
    rating: 5.0,
    description: "A classic bouquet of premium pink roses.",
    stock: 8,
    discount: 5
  },
  {
    name: "Hot Pink Rose Bouquet",
    price: 175,
    rating: 4.9,
    description: "Vibrant pink roses for unforgettable moments.",
    stock: 9,
    discount: 0
  },
  {
    name: "Royal Rose Bouquet",
    price: 220,
    rating: 5.0,
    description: "Luxury roses designed for truly special occasions.",
    stock: 6,
    discount: 10
  },
  {
    name: "Lavender Rose Wrap",
    price: 160,
    rating: 4.8,
    description: "Lavender-toned roses wrapped in premium paper.",
    stock: 8,
    discount: 0
  },
  {
    name: "Fresh Flower Market Mix",
    price: 135,
    rating: 4.7,
    description: "A colorful selection inspired by a fresh flower market.",
    stock: 16,
    discount: 0
  },
  {
    name: "Pink Garden Collection",
    price: 150,
    rating: 4.8,
    description: "A lively collection of pink seasonal flowers.",
    stock: 12,
    discount: 0
  },
  {
    name: "Blooming Garden Mix",
    price: 140,
    rating: 4.7,
    description: "A rich mixture of fresh blooming flowers.",
    stock: 15,
    discount: 10
  },
  {
    name: "Tulip Garden Selection",
    price: 130,
    rating: 4.8,
    description: "Fresh tulips selected in beautiful seasonal colors.",
    stock: 14,
    discount: 0
  },
  {
    name: "White Blossom Collection",
    price: 145,
    rating: 4.9,
    description: "Elegant white blooms with fresh natural greenery.",
    stock: 10,
    discount: 0
  },
  {
    name: "Flower Shop Favorites",
    price: 125,
    rating: 4.7,
    description: "A colorful collection of our flower shop favorites.",
    stock: 18,
    discount: 0
  },
  {
    name: "Celebration Flower Mix",
    price: 150,
    rating: 4.8,
    description: "A bright arrangement perfect for celebrations.",
    stock: 15,
    discount: 5
  },
  {
    name: "Premium Seasonal Flowers",
    price: 170,
    rating: 4.9,
    description: "A premium selection of fresh seasonal flowers.",
    stock: 13,
    discount: 0
  },
  {
    name: "CADEAU Signature Bouquet",
    price: 240,
    rating: 5.0,
    description: "Our signature luxury arrangement created especially for CADEAU.",
    stock: 7,
    discount: 0
  }
].map((product, index) => ({
  id: index + 1,
  category: "flowers",
  image: flowerImages[index],
  ...product
}));

export default flowersProducts;