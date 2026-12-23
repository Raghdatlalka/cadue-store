import React, { useState } from "react";
import "./CategoryCatalog.css";
function CategoryCatalog({
  title,
  subtitle,
  products,
  onBack,
  addToCart,
  categoryType
}) {
  const [selectedProduct, setSelectedProduct] = useState(null);

  // FAVORITES
  const [favorites, setFavorites] = useState([]);

  const toggleFavorite = (productId) => {
    setFavorites((prevFavorites) =>
      prevFavorites.includes(productId)
        ? prevFavorites.filter((id) => id !== productId)
        : [...prevFavorites, productId]
    );
  };

  const getDecoration = () => {
    switch (categoryType) {
      case "gifts":
        return "🎁";

      case "chocolate":
        return "🍫";

      case "graduation":
        return "🎓";

      case "baby":
        return "🧸";

      default:
        return "";
    }
  };

  return (
    <div className="flowers-page">

      {/* HEADER */}

      <div
        className={`flowers-header category-header ${
          categoryType || ""
        }`}
      >
        <button
          className="back-home-btn"
          onClick={onBack}
        >
          ← Back
        </button>

        {categoryType !== "flowers" && (
          <div className="category-decoration">
            {getDecoration()}
          </div>
        )}

        <p className="flowers-small-title">
          CADEAU COLLECTION
        </p>

        <h1>{title}</h1>

        <p className="flowers-subtitle">
          {subtitle}
        </p>
      </div>


      {/* PRODUCTS */}

      <div className="flowers-products-grid">

        {products.map((product) => {

          const discountedPrice =
            product.discount > 0
              ? Math.round(
                  product.price -
                    (product.price * product.discount) / 100
                )
              : product.price;

          const isFavorite = favorites.includes(product.id);

          return (
            <div
              className="catalog-product-card"
              key={product.id}
            >

              {/* IMAGE */}

              <div className="catalog-image-box">

                {product.discount > 0 && (
                  <span className="discount-badge">
                    -{product.discount}%
                  </span>
                )}

                <button
                  className={`catalog-heart ${
                    isFavorite ? "active" : ""
                  }`}
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  aria-label={
                    isFavorite
                      ? "Remove from favorites"
                      : "Add to favorites"
                  }
                >
                  {isFavorite ? "♥" : "♡"}
                </button>

                <img
                  src={product.image}
                  alt={product.name}
                />
              </div>


              {/* PRODUCT INFORMATION */}

              <div className="catalog-product-info">

                <h3>{product.name}</h3>

                <div className="catalog-rating">
                  ★★★★★
                  <span>{product.rating}</span>
                </div>

                <p className="catalog-description">
                  {product.description}
                </p>

                <div className="catalog-stock">
                  {product.stock > 0
                    ? `In Stock: ${product.stock}`
                    : "Out of Stock"}
                </div>


                {/* PRICE */}

                <div className="catalog-price">

                  {product.discount > 0 && (
                    <span className="old-price">
                      ₪{product.price}
                    </span>
                  )}

                  <span className="new-price">
                    ₪{discountedPrice}
                  </span>

                </div>


                {/* BUTTONS */}

                <button
                  className="catalog-details-btn"
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                >
                  View Details
                </button>

                <button
                  className="catalog-cart-btn"
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() =>
                    addToCart && addToCart(product)
                  }
                >
                  {product.stock > 0
                    ? "Add To Cart"
                    : "Out of Stock"}
                </button>

              </div>
            </div>
          );
        })}

      </div>


      {/* PRODUCT DETAILS POPUP */}

      {selectedProduct && (
        <div
          className="catalog-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="catalog-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="catalog-modal-close"
              type="button"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>


            {/* IMAGE */}

            <div className="catalog-modal-image">

              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
              />

            </div>


            {/* DETAILS */}

            <div className="catalog-modal-content">

              <p className="catalog-modal-small">
                CADEAU COLLECTION
              </p>

              <h2>
                {selectedProduct.name}
              </h2>

              <div className="catalog-rating">
                ★★★★★
                <span>
                  {selectedProduct.rating}
                </span>
              </div>

              <p className="catalog-modal-description">
                {selectedProduct.description}
              </p>

              <div className="catalog-stock">
                {selectedProduct.stock > 0
                  ? `In Stock: ${selectedProduct.stock}`
                  : "Out of Stock"}
              </div>


              {/* PRICE */}

              <div className="catalog-modal-price">

                {selectedProduct.discount > 0 && (
                  <span className="old-price">
                    ₪{selectedProduct.price}
                  </span>
                )}

                <span className="new-price">
                  ₪
                  {selectedProduct.discount > 0
                    ? Math.round(
                        selectedProduct.price -
                          (selectedProduct.price *
                            selectedProduct.discount) /
                            100
                      )
                    : selectedProduct.price}
                </span>

              </div>


              {/* FAVORITE INSIDE POPUP */}

              <button
                className={`catalog-modal-favorite ${
                  favorites.includes(selectedProduct.id)
                    ? "active"
                    : ""
                }`}
                type="button"
                onClick={() =>
                  toggleFavorite(selectedProduct.id)
                }
              >
                {favorites.includes(selectedProduct.id)
                  ? "♥ Added to Favorites"
                  : "♡ Add to Favorites"}
              </button>


              {/* ADD TO CART */}

              <button
                className="catalog-modal-cart"
                type="button"
                disabled={selectedProduct.stock <= 0}
                onClick={() =>
                  addToCart &&
                  addToCart(selectedProduct)
                }
              >
                {selectedProduct.stock > 0
                  ? "Add To Cart"
                  : "Out of Stock"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default CategoryCatalog;