import { useState, useEffect } from "react";
import "./App.css";
import Chat from "./Chat";
import CategoryCatalog from "./components/CategoryCatalog";
import AdminDashboard from "./components/AdminDashboard";

import flowersProducts from "./data/flowersProducts";
import giftsProducts from "./data/giftsProducts";
import chocolateProducts from "./data/chocolateProducts";
import graduationProducts from "./data/graduationProducts";
import babyProducts from "./data/babyProducts";

import logo from "./images/logo.png";
import hero from "./images/hero.jpg";
import flower from "./images/flower.jpg";
import gift from "./images/gift.jpg";
import chocolate from "./images/c1.jpg";
import aboutImg from "./images/about2.jpg";

import flowersCategory from "./images/flowers-category.jpg";
import giftsCategory from "./images/gifts-category.jpg";
import chocolateCategory from "./images/chocolate-category.jpg";
import graduationCategory from "./images/graduation-category.jpg";
import babyCategory from "./images/baby-category.jpg";


function App() {

  const [cartItems, setCartItems] = useState([]);

  const [page, setPage] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
 
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerMessage, setRegisterMessage] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(
  JSON.parse(localStorage.getItem("user")) || null
  
);
const [orders, setOrders] = useState([]);
const [ordersLoading, setOrdersLoading] = useState(false);
const [checkoutCity, setCheckoutCity] = useState("");
const [checkoutAddress, setCheckoutAddress] = useState("");
const [checkoutNotes, setCheckoutNotes] = useState("");
const handleLogin = async () => {
  try {
    const response = await fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: loginEmail,
        password: loginPassword,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      setLoginMessage("Login successful");

      if (currentUser && currentUser.id !== data.user.id) {
        setCartItems([]);
      }

      setOrders([]);
      setCheckoutCity("");
      setCheckoutAddress("");
      setCheckoutNotes("");

      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      setCurrentUser(data.user);
      setPage("home");
    } else {
      setLoginMessage(data.message || "Invalid email or password");
    }
  } catch (error) {
    setLoginMessage("Server error");
  }
};

const handleRegister = async () => {
  try {
    const response = await fetch("http://localhost:5000/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: registerName,
        email: registerEmail,
        phone: registerPhone,
        password: registerPassword,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      setRegisterMessage(data.message || "Account created successfully");
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPhone("");
      setRegisterPassword("");
    } else {
      setRegisterMessage(data.message || "Registration failed");
    }
  } catch (error) {
    setRegisterMessage("Server error. Please try again.");
  }
};
const loadOrders = async () => {
  if (!currentUser?.id) return;

  setOrdersLoading(true);

  try {
   const response = await fetch(
  `http://localhost:5000/api/orders/${currentUser.id}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  }
);
    const data = await response.json();

    if (response.ok) {
      setOrders(data.orders || []);
    } else {
      setOrders([]);
    }
  } catch (error) {
    setOrders([]);
  } finally {
    setOrdersLoading(false);
  }
};

const handleCheckout = async () => {
  if (!currentUser) {
    setPage("login");
    return;
  }

  if (cartItems.length === 0) return;

  try {
    const response = await fetch("http://localhost:5000/api/orders", {
      method: "POST",

headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
},
     body: JSON.stringify({
  userId: currentUser.id,

  items: cartItems.map((item) => ({
    productId: item.id,
    name: item.name,
    image: item.image,
    price: item.price,
    
        quantity: item.quantity,
      })),

      total: cartTotal >= 250 ? cartTotal : cartTotal + 25,

      delivery: {
        name: currentUser.name,
        phone: currentUser.phone,
        city: checkoutCity,
        address: checkoutAddress,
        notes: checkoutNotes,
      },
    }),
  });

  if (response.ok) {
    setCartItems([]);
    await loadOrders();
    setPage("orders");
  }
} catch (error) {
  console.error(error);
}
};

  /* ======================================================
     ADD TO CART
  ====================================================== */

  const addToCart = (product) => {

    const productId =
      product.id ||
      product.name ||
      product.title;


    setCartItems((prevItems) => {

      const existingItem = prevItems.find(
        (item) => item.cartId === productId
      );


      if (existingItem) {

        return prevItems.map((item) =>
          item.cartId === productId
            ? {
                ...item,
                quantity: item.quantity + 1
              }
            : item
        );

      }


      return [
        ...prevItems,
        {
          ...product,
          cartId: productId,
          quantity: 1
        }
      ];

    });

  };


  /* ======================================================
     CART COUNT
  ====================================================== */

  const cartCount = cartItems.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );


  /* ======================================================
     INCREASE QUANTITY
  ====================================================== */

  const increaseQuantity = (cartId) => {

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.cartId === cartId
          ? {
              ...item,
              quantity: item.quantity + 1
            }
          : item
      )
    );

  };


  /* ======================================================
     DECREASE QUANTITY
  ====================================================== */

  const decreaseQuantity = (cartId) => {

    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.cartId === cartId
            ? {
                ...item,
                quantity: item.quantity - 1
              }
            : item
        )
        .filter((item) =>
          item.quantity > 0
        )
    );

  };


  /* ======================================================
     REMOVE FROM CART
  ====================================================== */

  const removeFromCart = (cartId) => {

    setCartItems((prevItems) =>
      prevItems.filter(
        (item) =>
          item.cartId !== cartId
      )
    );

  };

/* ======================================================
   GET PRODUCT PRICE
====================================================== */
const getProductPrice = (product) => {
  const price =
    typeof product.price === "string"
      ? Number(product.price.replace(/[^0-9.]/g, ""))
      : product.price;

  if (!Number.isFinite(price) || price < 0) return 0;

  const discount = Number(product.discount) || 0;

  return discount > 0 && discount <= 100
    ? Math.round(price - (price * discount) / 100)
    : price;
};
 /* ======================================================
   CART TOTAL
====================================================== */

const cartTotal = cartItems.reduce(
  (total, item) =>
    total +
    getProductPrice(item) *
      item.quantity,
  0
);

return (

  <div className="app-layout">
    
     {/* ==================================================
          TOP BAR
      ================================================== */}

      <div className="top-bar">

        <p className="moving-text">

          Free delivery for orders over ₪550 ✨
          Luxury flowers & gifts for every special moment ✨

        </p>

      </div>



      {/* ==================================================
          NAVBAR
      ================================================== */}

      <nav className="navbar">

        <div className="logo-area">

          <img
            src={logo}
            alt="CADEAU Logo"
            className="logo-img"
          />

        </div>

        

        <button
  className="mobile-menu-btn"
  type="button"
  aria-label="Toggle navigation menu"
  aria-expanded={mobileMenuOpen}
  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
>
  {mobileMenuOpen ? "✕" : "☰"}
</button>
<div className={`links ${mobileMenuOpen ? "mobile-open" : ""}`}>
<button
  className="nav-btn"
  onClick={() => {
    setPage("home");
    setMobileMenuOpen(false);
  }}
>
  Home
</button>
          
<button
  className="nav-btn"
  onClick={() => {
    setPage("products");
    setMobileMenuOpen(false);
  }}
>
  Products
</button>

         
<button
  className="nav-btn"
  onClick={() => {
    setPage("reviews");
    setMobileMenuOpen(false);
  }}
>
  Reviews
</button>
{currentUser && (
  <button
    className="nav-btn"
    onClick={() => {
      setPage("chat");
      setMobileMenuOpen(false);
    }}
  >
    Chat
  </button>
)}

<button
  className="nav-btn"
  onClick={() => {
    setPage("cart");
    setMobileMenuOpen(false);
  }}
>
  🛒 {cartCount}
</button>


        {currentUser ? (
  <>
    {currentUser.role === "admin" && (
     
<button
  className="nav-btn"
  onClick={() => {
    setPage("admin");
    setMobileMenuOpen(false);
  }}
>
  Admin Dashboard
</button>

    )}
 
<button
  className="nav-btn"
  onClick={() => {
    setPage("profile");
    setMobileMenuOpen(false);
  }}
>
  👤 {currentUser.name}
</button>

<button
  className="nav-btn"
  onClick={() => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setCurrentUser(null);
    setCartItems([]);
    setOrders([]);

    setCheckoutCity("");
    setCheckoutAddress("");
    setCheckoutNotes("");

    setPage("home");
    setMobileMenuOpen(false);
  }}
>
  Logout
</button>

  </>
) : (
  <>
    
<button
  className="nav-btn"
  onClick={() => {
    setPage("login");
    setMobileMenuOpen(false);
  }}
>
  👤
</button>


<button
  className="nav-btn"
  onClick={() => {
    setPage("register");
    setMobileMenuOpen(false);
  }}
>
  Register
</button>

  </>
)}

        </div>

      </nav>



      {/* ==================================================
          HOME PAGE
      ================================================== */}

      {page === "home" && (

        <>


          {/* HERO */}

          <section
            className="hero"
            style={{
              backgroundImage:
                `url(${hero})`
            }}
          >

            <div className="hero-text">

              <h1>
                Luxury Flowers & Gifts
              </h1>

              <p>
                Elegant gifts for every
                special moment
              </p>

              <button
                onClick={() =>
                  setPage("products")
                }
              >
                Shop Now
              </button>

            </div>

          </section>



          {/* ABOUT */}

          <section className="about">

            <div className="about-image">

              <img
                src={aboutImg}
                alt="About CADEAU"
              />

            </div>


            <div className="about-text">

              <p className="about-subtitle">
                About CADEAU
              </p>

              <h2>
                Our Story
              </h2>

              <p>

                CADEAU is a luxury flower
                and gift store specializing
                in elegant flower bouquets,
                premium gifts, chocolates,
                and unforgettable moments
                for every special occasion.

              </p>

              <button>
                Discover More
              </button>

            </div>

          </section>



          {/* WHY CHOOSE US */}

<section className="why">

  <span className="why-label">
    THE CADEAU EXPERIENCE
  </span>

  <h2>It's All in the Details</h2>

  <p className="why-subtitle">
    Thoughtfully chosen. Beautifully presented.
  </p>

  <div className="why-list">

    <div className="why-card">

      <svg className="why-icon" viewBox="0 0 48 48">
        <path d="M24 39V22
                 M24 34Q8 34 10 23Q23 23 24 34
                 M24 30Q40 30 38 19Q26 19 24 30"/>
        <path d="M24 12C15 0 9 14 19 19
                 C9 27 24 30 24 21
                 C30 30 40 20 30 17
                 C40 6 25 2 24 12Z"/>
        <circle cx="24" cy="17" r="3"/>
      </svg>

      <h3>Elegant Designs</h3>

      <p>Made for every special moment.</p>

    </div>

    <div className="why-card">

      <svg className="why-icon" viewBox="0 0 48 48">
        <path d="M4 11H29V33H4Z
                 M29 18H37L44 26V33H29
                 M31 19V26H43
                 M1 17H12
                 M1 23H9"/>
        <circle cx="12" cy="34" r="4"/>
        <circle cx="36" cy="34" r="4"/>
      </svg>

      <h3>Fast Delivery</h3>

      <p>Delivered with love and care.</p>

    </div>

    <div className="why-card">

      <svg className="why-icon" viewBox="0 0 48 48">
        <path d="M7 20H41V40H7Z
                 M4 13H44V20H4Z
                 M24 13V40
                 M24 13C8 13 9 0 18 5L24 13Z
                 M24 13C40 13 39 0 30 5L24 13Z"/>
      </svg>

      <h3>Premium Quality</h3>

      <p>Exceptional in every detail.</p>

    </div>

  </div>

  <div className="why-line"></div>

</section>

          {/* CATEGORIES */}

          <CategoriesSection
            setPage={setPage}
          />



         {/* FEATURED PRODUCTS */}

<section className="featured-section">

  <div className="section-title">

    <p>OUR COLLECTION</p>

    <h2>Featured Products</h2>

    <span>
      Carefully selected gifts and flower
      arrangements made with love.
    </span>

  </div>

  <ProductsSection
    flower={flower}
    gift={gift}
    chocolate={chocolate}
    addToCart={addToCart}
    setSelectedProduct={setSelectedProduct}
  />

</section>
          <ReviewsSection />

        </>

      )}



      {/* ==================================================
          CATEGORIES PAGE
      ================================================== */}

      {page === "categories" && (

        <CategoriesSection
          setPage={setPage}
        />

      )}



      {/* ==================================================
          FLOWERS
      ================================================== */}

      {page === "flowers" && (

<CategoryCatalog
  title="Flowers"
  subtitle="Fresh flowers arranged with love for every special moment."
  categoryType="flowers"
  products={flowersProducts}
  onBack={() =>
    setPage("products")
  }
  addToCart={addToCart}
/>

      )}

     {/* ==================================================
          GIFTS
      ================================================== */}

      {page === "gifts" && (

        <CategoryCatalog
          title="Gifts"
          subtitle="Thoughtful and elegant gifts created for every special moment."
          categoryType="gifts"
          products={giftsProducts}
          onBack={() =>
  setPage("products")
}
          addToCart={addToCart}
        />

      )}



      {/* ==================================================
          CHOCOLATE
      ================================================== */}

      {page === "chocolate" && (

        <CategoryCatalog
          title="Chocolate"
          subtitle="Premium chocolate gifts created for sweet and unforgettable moments."
          categoryType="chocolate"
          products={chocolateProducts}
          onBack={() =>
  setPage("products")
}
          addToCart={addToCart}
        />

      )}



      {/* ==================================================
          GRADUATION
      ================================================== */}

      {page === "graduation" && (

        <CategoryCatalog
          title="Graduation"
          subtitle="Celebrate every achievement with elegant gifts made for unforgettable success."
          categoryType="graduation"
          products={graduationProducts}
         onBack={() =>
  setPage("products")
}
          addToCart={addToCart}
        />

      )}



      {/* ==================================================
          BABY
      ================================================== */}

      {page === "baby" && (

        <CategoryCatalog
          title="Baby Gifts"
          subtitle="Sweet and thoughtful gifts to welcome the newest little member of the family."
          categoryType="baby"
          products={babyProducts}
         onBack={() =>
  setPage("products")
}
          addToCart={addToCart}
        />

      )}


{/* ==================================================
    PRODUCTS PAGE
================================================== */}

{page === "products" && (
  <section className="products-page">

    <div className="section-title">
      <p>CADEAU COLLECTION</p>
      <h2>Our Products</h2>
      <span>Choose a category to explore our collection.</span>
    </div>

    <div className="product-category-buttons">

      <button onClick={() => setPage("flowers")}>
        Flowers
      </button>

      <button onClick={() => setPage("gifts")}>
        Gifts
      </button>

      <button onClick={() => setPage("chocolate")}>
        Chocolate
      </button>

      <button onClick={() => setPage("graduation")}>
        Graduation
      </button>

      <button onClick={() => setPage("baby")}>
        Baby Gifts
      </button>

    </div>

  </section>
)}


      {/* ==================================================
          CART PAGE
      ================================================== */}

      {page === "cart" && (

        <section className="cart-page">

          <div className="section-title">

            <p>
              YOUR BAG
            </p>

            <h2>
              Shopping Cart
            </h2>

            <span>
              Review your selected items
              before checkout.
            </span>

          </div>


          {cartItems.length === 0 ? (

            <div className="empty-cart">

              <h3>
                Your cart is empty 🛒
              </h3>

              <p>
                Add something special
                from our collection.
              </p>

              <button
                onClick={() =>
                  setPage("categories")
                }
              >
                Explore Collection
              </button>

            </div>

          ) : (

            <div className="cart-content">


              <div className="cart-items">

                {cartItems.map((item) => {

                  const itemPrice =
                    getProductPrice(item);

                  const productName =
                    item.name ||
                    item.title ||
                    "CADEAU Product";


                  return (

                   
<div className="cart-item" key={item.cartId}>

<img
  src={item.image}
  alt={productName}
/>

<div className="cart-item-info">

  <h3>{productName}</h3>

  <p className="cart-item-price">
    ₪{itemPrice}
  </p>

  <div className="cart-quantity">

    <button
      onClick={() =>
        decreaseQuantity(item.cartId)
      }
    >
      −
    </button>

    <span>{item.quantity}</span>

    <button
      onClick={() =>
        increaseQuantity(item.cartId)
      }
    >
      +
    </button>

  </div>

</div>

<div className="cart-item-actions">

  <p className="cart-item-subtotal">
    Subtotal
    <strong>
      ₪{itemPrice * item.quantity}
    </strong>
  </p>

  <button
    className="remove-cart-btn"
    onClick={() =>
      removeFromCart(item.cartId)
    }
  >
    Remove
  </button>

</div>

</div>

);

})}

</div>

              {/* CART SUMMARY */}

              <div className="cart-summary">

                <p className="cart-summary-small">
                  ORDER SUMMARY
                </p>

                <h3>
                  Your Order
                </h3>


                <div className="cart-summary-row">

                  <span>
                    Items
                  </span>

                  <span>
                    {cartCount}
                  </span>

                </div>


                <div className="cart-summary-row">

                  <span>
                    Delivery
                  </span>

                  <span>
                    {cartTotal >= 250
                      ? "Free"
                      : "₪25"}
                  </span>

                </div>


                <div className="cart-summary-total">

                  <span>
                    Total
                  </span>

                  <strong>
                    ₪
                    {cartTotal >= 250
                      ? cartTotal
                      : cartTotal + 25}
                  </strong>

                </div>


                {cartTotal < 250 && (

                  <p className="free-delivery-note">
                    Add ₪
                    {250 - cartTotal} more
                    for free delivery.
                  </p>

                )}


                <button
  className="checkout-btn"
  onClick={() => {
    if (currentUser) {
      setPage("checkout");
    } else {
      setPage("login");
    }
  }}
>
  Proceed To Checkout
</button>

              </div>

            </div>

          )}

        </section>

      )}


{/* ==================================================
    CHECKOUT PAGE
================================================== */}

{page === "checkout" && currentUser && (
  <section className="checkout-page">

    <div className="checkout-card">

<div className="checkout-heading">
  <div className="checkout-icon">🚚</div>

  <p>Fast & Secure Delivery</p>

  <h2>Checkout</h2>

  <span>
    Complete your details and we'll prepare your order with care.
  </span>
</div>
     <input
  type="text"
  placeholder="Full Name"
  defaultValue={currentUser.name}
/>

<input
  type="text"
  placeholder="Phone"
  defaultValue={currentUser.phone}
/>

<input
  type="text"
  placeholder="City"
  value={checkoutCity}
  onChange={(e) => setCheckoutCity(e.target.value)}
/>

<input
  type="text"
  placeholder="Address"
  value={checkoutAddress}
  onChange={(e) => setCheckoutAddress(e.target.value)}
/>

<textarea
  placeholder="Delivery Notes"
  value={checkoutNotes}
  onChange={(e) => setCheckoutNotes(e.target.value)}
/>

      <div className="checkout-total">
        Total: ₪{cartTotal >= 250 ? cartTotal : cartTotal + 25}
      </div>

      <button onClick={handleCheckout}>
        Place Order
      </button>

    </div>

  </section>
)}
      {/* ==================================================
          LOGIN
      ================================================== */}

{page === "login" && (
  <section className="auth-page">
    <div className="luxury-login">

      <div className="login-photo">
        <div className="login-photo-text">
          <span>THE ART OF GIFTING</span>
          <h2>Every gift tells a story.</h2>
          <p>Beautiful moments begin with CADEAU.</p>
        </div>
      </div>

      <div className="login-content">
        <div className="login-content-inner">
          <p className="login-brand">✦ CADEAU ✦</p>
          <p className="login-welcome">WELCOME TO CADEAU</p>

          <h2>Welcome Back</h2>
          <p className="login-description">
            Sign in to continue your gifting journey.
          </p>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
          />

          <button
            className="luxury-login-btn"
            onClick={handleLogin}
          >
            Sign In
          </button>

          {loginMessage && (
            <p className="auth-message">{loginMessage}</p>
          )}

          <p className="login-register">
            New to CADEAU?{" "}
            <button
              type="button"
              onClick={() => setPage("register")}
            >
              Create an Account
            </button>
          </p>
        </div>
      </div>

    </div>
  </section>
)}

{/* ==================================================
    REGISTER
================================================== */}

{page === "register" && (
  <section className="login-page">
    <h2>Register</h2>

    <div className="login-form">
      <input
        type="text"
        placeholder="Full Name"
        value={registerName}
        onChange={(e) => setRegisterName(e.target.value)}
      />

      <input
        type="email"
        placeholder="Email"
        value={registerEmail}
        onChange={(e) => setRegisterEmail(e.target.value)}
      />

      <input
        type="text"
        placeholder="Phone"
        value={registerPhone}
        onChange={(e) => setRegisterPhone(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={registerPassword}
        onChange={(e) => setRegisterPassword(e.target.value)}
      />

      <button onClick={handleRegister}>
        Create Account
      </button>

      {registerMessage && <p>{registerMessage}</p>}

      <p>
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => setPage("login")}
        >
          Login
        </button>
      </p>
    </div>
  </section>
)}
{/* ==================================================
    PROFILE
================================================== */}

{page === "profile" && currentUser && (
  <section className="profile-page">
    <div className="profile-card">

      <div className="profile-avatar">👤</div>

      <h2>My Profile</h2>
      <p className="profile-subtitle">Account Information</p>

      <div className="profile-info">

        <div className="profile-row">
          <span className="profile-label">Full Name</span>
          <span className="profile-value">{currentUser.name}</span>
        </div>

        <div className="profile-row">
          <span className="profile-label">Email</span>
          <span className="profile-value">{currentUser.email}</span>
        </div>

        <div className="profile-row">
          <span className="profile-label">Phone</span>
          <span className="profile-value">
            {currentUser.phone || "Not provided"}
          </span>
        </div>

      </div>
<button
  className="profile-orders-btn"
  type="button"
  onClick={async () => {
    await loadOrders();
    setPage("orders");
  }}>
  <span className="orders-icon">🛍️</span>
  <span>My Orders</span>
</button>
      <button
        className="profile-logout"
        type="button"
        
onClick={() => {
  localStorage.removeItem("user");
  localStorage.removeItem("token");

  setCurrentUser(null);
  setCartItems([]);
  setOrders([]);

  setCheckoutCity("");
  setCheckoutAddress("");
  setCheckoutNotes("");

  setPage("home");

        }}
      >
        Logout
      </button>

    </div>
  </section>
)}
{/* ADMIN DASHBOARD */}
{page === "admin" && currentUser?.role === "admin" && (
  <AdminDashboard />
)}

{/* ==================================================
    MY ORDERS
================================================== */}

{page === "orders" && currentUser && (
  <section className="orders-page">
    <div className="orders-container">

      <div className="orders-header">
        <div>
          <h2>My Orders</h2>
          <p>Track and review your previous orders</p>
        </div>
<button
  className="back-btn"
  onClick={() => setPage("home")}
>
  ← Back
</button>
      </div>

      {ordersLoading ? (

        <div className="orders-empty">
          <h3>Loading orders...</h3>
        </div>

      ) : orders.length === 0 ? (

        <div className="orders-empty">

          <div className="orders-empty-icon">
            🛍️
          </div>

          <h3>No orders yet</h3>

          <p>
            Your orders will appear here after you complete your first purchase.
          </p>

          <button
            className="orders-shop-btn"
            type="button"
            onClick={() => setPage("products")}
          >
            Start Shopping
          </button>

        </div>

      ) : (

        <div className="orders-list">

          {orders.map((order) => (

            <div
              className="order-card"
              key={order._id}
            >

              <div className="order-card-header">

                <div>
                  <h3>
                    Order #{order._id.slice(-6)}
                  </h3>

                  <p>
                    {new Date(
                      order.createdAt
                    ).toLocaleDateString()}
                  </p>
                </div>

                <span className="order-status">
                  {order.status || "Pending"}
                </span>

              </div>


              <div className="order-items">

                {order.items.map((item, index) => (

                  <div
                    className="order-item"
                    key={index}
                  >

                    <div className="order-product">

                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="order-product-image"
                        />
                      )}

                      <div className="order-product-details">

                        <strong>
                          {item.name}
                        </strong>

                        <p>
                          Quantity: {item.quantity}
                        </p>

                      </div>

                    </div>


                    <span className="order-item-price">
                      ₪{item.price * item.quantity}
                    </span>

                  </div>

                ))}

              </div>


              <div className="order-total">

                <strong>
                  Total
                </strong>

                <strong>
                  ₪{order.total}
                </strong>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  </section>
)}


{/* ==================================================
    FEATURED PRODUCT POPUP
================================================== */}

{selectedProduct && (

  <div
    className="popup"
    onClick={() => setSelectedProduct(null)}
  >

    <div
      className="popup-content"
      onClick={(e) => e.stopPropagation()}
    >

      <button
        className="close-btn"
        onClick={() => setSelectedProduct(null)}
      >
        ×
      </button>


      <img
        src={selectedProduct.image}
        alt={
          selectedProduct.name ||
          selectedProduct.title
        }
      />


      <h2>
        {selectedProduct.name ||
          selectedProduct.title}
      </h2>


      <p>
        {selectedProduct.description}
      </p>


      <h3>
        {typeof selectedProduct.price === "number"
          ? `₪${getProductPrice(selectedProduct)}`
          : selectedProduct.price}
      </h3>


      <button
        onClick={() =>
          addToCart(selectedProduct)
        }
      >
        Add To Cart
      </button>

    </div>

  </div>

)}

{/* CHAT PAGE */}
{page === "chat" && currentUser && (
  <Chat />
)}
{/* ==================================================
    FOOTER
================================================== */}
{/* REVIEWS PAGE */}
{page === "reviews" && (
  <ReviewsSection />
)}

<footer className="footer">

  <h3>
    CADEAU
  </h3>

  <p>
    Flowers and gifts for every special moment
  </p>

  <p>
    © 2026 CADEAU. All rights reserved.
  </p>

</footer>

</div>

);

}


/* ==================================================
    CATEGORIES
================================================== */

function CategoriesSection({
  setPage
}) {

  return (

    <section className="categories">

      <div className="section-title">

        <p>
          Shop by Category
        </p>

        <h2>
          Explore Our Collections
        </h2>

        <span>
          Find the perfect flowers and gifts
          for every special occasion.
        </span>

      </div>


      <div className="category-list">


        {/* FLOWERS */}

        <div
          className="category-card"
          onClick={() =>
            setPage("flowers")
          }
          style={{
            cursor: "pointer"
          }}
        >

          <img
            src={flowersCategory}
            alt="Flowers"
          />

          <h3>
            Flowers
          </h3>

          <p>
            Fresh luxury bouquets
          </p>

        </div>


        {/* GIFTS */}

        <div
          className="category-card"
          onClick={() =>
            setPage("gifts")
          }
          style={{
            cursor: "pointer"
          }}
        >

          <img
            src={giftsCategory}
            alt="Gifts"
          />

          <h3>
            Gifts
          </h3>

          <p>
            Elegant gifts
          </p>

        </div>


        {/* CHOCOLATE */}

        <div
          className="category-card"
          onClick={() =>
            setPage("chocolate")
          }
          style={{
            cursor: "pointer"
          }}
        >

          <img
            src={chocolateCategory}
            alt="Chocolate"
          />

          <h3>
            Chocolate
          </h3>

          <p>
            Premium chocolate
          </p>

        </div>


        {/* GRADUATION */}

        <div
          className="category-card"
          onClick={() =>
            setPage("graduation")
          }
          style={{
            cursor: "pointer"
          }}
        >

          <img
            src={graduationCategory}
            alt="Graduation"
          />

          <h3>
            Graduation
          </h3>

          <p>
            Celebrate success
          </p>

        </div>


        {/* BABY */}

        <div
          className="category-card"
          onClick={() =>
            setPage("baby")
          }
          style={{
            cursor: "pointer"
          }}
        >

          <img
            src={babyCategory}
            alt="Baby Gifts"
          />

          <h3>
            Baby Gifts
          </h3>

          <p>
            Welcome the new baby
          </p>

        </div>

      </div>

    </section>

  );

}
/* ======================================================
   FEATURED PRODUCTS
====================================================== */

function ProductsSection({

  flower,

  gift,

  chocolate,

  addToCart,

  setSelectedProduct

}) {


  const featuredProducts = [

    {
      id: "featured-flower",
      image: flower,
      name: "Flower Bouquet",
      title: "Flower Bouquet",
      description:
        "Beautiful fresh flowers",
      price: 120
    },

    {
      id: "featured-gift",
      image: gift,
      name: "Gift Box",
      title: "Gift Box",
      description:
        "Elegant gift for special moments",
      price: 180
    },

    {
      id: "featured-chocolate",
      image: chocolate,
      name: "Chocolate Box",
      title: "Chocolate Box",
      description:
        "Luxury chocolate package",
      price: 190
    }

  ];


  return (

    <section className="products">

      <div className="product-list">

        {featuredProducts.map(
          (product) => (

            <ProductCard
              key={product.id}
              product={product}
              addToCart={addToCart}
              setSelectedProduct={
                setSelectedProduct
              }
            />

          )
        )}

      </div>

    </section>

  );

}



/* ======================================================
   PRODUCT CARD
====================================================== */

function ProductCard({

  product,

  addToCart,

  setSelectedProduct

}) {

  return (

    <div className="product-card">


      <img
        src={product.image}
        alt={product.name}
        onClick={() =>
          setSelectedProduct(product)
        }
      />


      <h3>
        {product.name}
      </h3>


      <p>
        {product.description}
      </p>


      <span>
        ₪{product.price}
      </span>


      <button
        onClick={() =>
          setSelectedProduct(product)
        }
      >
        View Details
      </button>


      <button
        onClick={() =>
          addToCart(product)
        }
      >
        Add To Cart
      </button>


    </div>

  );

}



/* ======================================================
   SERVICES
====================================================== */

function ServicesSection() {

  return (

    <section className="services">

      <h2>
        Our Services
      </h2>


      <div className="service-list">


        <div className="service-card">

          <h3>
            Online Orders
          </h3>

          <p>
            Customers can order flowers
            and gifts online easily.
          </p>

        </div>


        <div className="service-card">

          <h3>
            Gift Delivery
          </h3>

          <p>
            Orders can be delivered
            to different areas.
          </p>

        </div>


        <div className="service-card">

          <h3>
            Secure Login
          </h3>

          <p>
            Users can create accounts
            and access private pages securely.
          </p>

        </div>


      </div>

    </section>

  );

}


/* ======================================================
   REVIEWS
====================================================== */
function ReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");

  const currentUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const token = localStorage.getItem("token");
  const API = "http://localhost:5000/api";

  const isAdmin = currentUser?.role === "admin";

  // LOAD REVIEWS
  useEffect(() => {
    fetch("http://localhost:5000/api/reviews")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load reviews");
        }
        return res.json();
      })
      .then((data) => setReviews(data.reviews))
      .catch(() => setMessage("Failed to load reviews"));
  }, []);

  // SEND REQUEST
  const sendRequest = async (url, method, body) => {
    const res = await fetch(`${API}${url}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      throw new Error("Request failed. Please try again.");
    }

    return res.json();
  };

  // ADD REVIEW
  const addReview = async (e) => {
    e.preventDefault();

    if (!text.trim()) return;

    try {
      const data = await sendRequest(
        "/reviews",
        "POST",
        { text }
      );

      setReviews((prev) => [data.review, ...prev]);
      setText("");
      setMessage("Review added successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  // LIKE REVIEW
  const likeReview = async (id) => {
    if (!currentUser) {
      setMessage("Please log in to like a review.");
      return;
    }

    try {
      const data = await sendRequest(
        `/reviews/${id}/like`,
        "PATCH"
      );

      setReviews((prev) =>
        prev.map((review) =>
          review._id === id ? data.review : review
        )
      );

      setMessage("");
    } catch (error) {
      setMessage(error.message);
    }
  };

  // ADMIN REPLY
  const replyToReview = async (id) => {
    const reply = window.prompt("Write your reply:");

    if (!reply || !reply.trim()) return;

    try {
      const data = await sendRequest(
        `/admin/reviews/${id}/reply`,
        "PATCH",
        { reply }
      );

      setReviews((prev) =>
        prev.map((review) =>
          review._id === id ? data.review : review
        )
      );

      setMessage("Reply added successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  // ADMIN DELETE
  const deleteReview = async (id) => {
    if (!window.confirm("Delete this review?")) return;

    try {
      await sendRequest(
        `/admin/reviews/${id}`,
        "DELETE"
      );

      setReviews((prev) =>
        prev.filter((review) => review._id !== id)
      );

      setMessage("Review deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <section className="reviews">
      <div className="section-title">
        <p>CUSTOMER MESSAGES</p>
        <h2>What Our Customers Say</h2>
        <span>Share your experience with CADEAU.</span>
      </div>

      {currentUser ? (
        <form
          className="review-form"
          onSubmit={addReview}
        >
          <textarea
            placeholder="Write your review..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            required
          />

          <button type="submit">
            Post Review
          </button>
        </form>
      ) : (
        <p className="review-notice">
          Please log in to write a review.
        </p>
      )}

      {message && (
        <p className="review-notice">{message}</p>
      )}

      <div className="reviews-chat">
        {reviews.length === 0 && (
          <p className="review-notice">
            No reviews yet.
          </p>
        )}

        {reviews.map((review, index) => (
          <div
            className={`review-message ${
              index % 2 === 0 ? "left" : "right"
            }`}
            key={review._id}
          >
            <div className="review-avatar">
              {review.name.charAt(0).toUpperCase()}
            </div>

            <div className="review-bubble">
              <div className="review-message-top">
                <strong>{review.name}</strong>

                <span>
                  {new Date(
                    review.createdAt
                  ).toLocaleString()}
                </span>
              </div>

              <p>{review.text}</p>

              <div className="review-actions">
                <button
                  onClick={() => likeReview(review._id)}
                >
                  {review.likes?.includes(currentUser?.id)
                    ? "♥"
                    : "♡"}{" "}
                  {review.likes?.length || 0}
                </button>

                {isAdmin && (
                  <>
                    <button
                      onClick={() =>
                        replyToReview(review._id)
                      }
                    >
                      Reply
                    </button>

                    <button
                      onClick={() =>
                        deleteReview(review._id)
                      }
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>

              {review.adminReply && (
                <div className="admin-reply">
                  <strong>CADEAU Admin</strong>
                  <p>{review.adminReply}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default App;