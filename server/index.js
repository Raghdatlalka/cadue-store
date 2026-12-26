const express = require("express");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Order = require("./models/Order");
const Review = require("./models/Review");
const Message = require("./models/Message");
const {
  encryptMessage,
  decryptMessage,
} = require("./chatEncryption");
const { getProductById, getProductPrice } = require("./products");
const jwt = require("jsonwebtoken");
const passport = require("passport");
const { Strategy: JwtStrategy, ExtractJwt } = require("passport-jwt");

dotenv.config();


const app = express();

app.set("trust proxy", 1);

app.use(cors());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

app.use(express.json());
app.use(passport.initialize());


passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET,
    },
    async (payload, done) => {
      try {
        const user = await User.findById(payload.id);

        if (!user) {
          return done(null, false);
        }

        return done(null, user);
      } catch (error) {
        return done(error, false);
      }
    }
  )
);


const requireAdmin = [
  passport.authenticate("jwt", { session: false }),

  (req, res, next) => {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: "Admin access only",
      });
    }

    next();
  },
];

// ==================================================
// CONNECT TO MONGODB
// ==================================================

mongoose
.connect(process.env.MONGO_URI, {
  dbName: "test",
})  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });


// ==================================================
// HOME
// ==================================================

app.get("/", (req, res) => {
  res.send("CADEAU Server is running");
});


// ==================================================
// REGISTER
// ==================================================

app.post("/api/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
// Validate email
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (typeof email !== "string" || !emailRegex.test(email)) {
  return res.status(400).json({
    message: "Invalid email address",
  });
}

// Validate password
if (typeof password !== "string" || password.length < 8) {
  return res.status(400).json({
    message: "Password must be at least 8 characters",
  });
}
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({
      message: "User registered successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});


// ==================================================
// LOGIN
// ==================================================

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }
    const token = jwt.sign(
  {
    id: user._id,
    email: user.email,
  },
  process.env.JWT_SECRET,
  {
    expiresIn: "1h",
  }
);

    res.status(200).json({
  message: "Login successful",
  token,

  
user: {
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
},

});
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});



// ==================================================
// GET MY ORDERS
// ==================================================

app.get(
  "/api/orders/:userId",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    try {
      // Only allow users to view their own orders
      if (req.params.userId !== req.user._id.toString()) {
        return res.status(403).json({
          message: "Access denied",
        });
      }

      const orders = await Order.find({
        userId: req.user._id,
      }).sort({ _id: -1 });

      res.status(200).json({
        orders,
      });
    } catch (error) {
      console.error("Error loading orders:", error);
      res.status(500).json({
        message: "Server error",
      });
    }
  }
);
// ==================================================
// CREATE ORDER
// ==================================================

app.post(
  "/api/orders",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    try {
      const { items, delivery } = req.body;

      if (
        !Array.isArray(items) ||
        items.length === 0 ||
        typeof delivery?.name !== "string" ||
        !delivery.name.trim() ||
        typeof delivery?.phone !== "string" ||
        !delivery.phone.trim() ||
        typeof delivery?.city !== "string" ||
        !delivery.city.trim() ||
        typeof delivery?.address !== "string" ||
        !delivery.address.trim()
      ) {
        return res.status(400).json({
          message: "Please complete all required order details",
        });
      }

      const verifiedItems = [];
      const quantities = new Map();
      let subtotal = 0;

      for (const item of items) {
        const product = getProductById(item?.productId);
        const quantity = item?.quantity;

        if (
          !product ||
          !Number.isSafeInteger(quantity) ||
          quantity < 1
        ) {
          return res.status(400).json({
            message: "Invalid product or quantity",
          });
        }

        const productId = String(product.id);
        const combinedQuantity =
          (quantities.get(productId) || 0) + quantity;

        if (combinedQuantity > product.stock) {
          return res.status(400).json({
            message: "Not enough stock available",
          });
        }

        quantities.set(productId, combinedQuantity);

        const price = getProductPrice(product);

        verifiedItems.push({
          productId,
          name: product.name,
          image: typeof item.image === "string" ? item.image : "",
          price,
          quantity,
        });

        subtotal += price * quantity;
      }

      const deliveryFee = subtotal >= 550 ? 0 : 25;
      const total = subtotal + deliveryFee;
      const newOrder = new Order({
        userId: req.user._id,
        items: verifiedItems,
        total,
        delivery: {
          name: delivery.name.trim(),
          phone: delivery.phone.trim(),
          city: delivery.city.trim(),
          address: delivery.address.trim(),
          notes: typeof delivery.notes === "string"
            ? delivery.notes.trim()
            : "",
        },
      });

      await newOrder.save();

      res.status(201).json({
        message: "Order created successfully",
        order: newOrder,
      });

    } catch (error) {
      console.error("Create order error:", error);

      res.status(500).json({
        message: "Server error",
      });
    }
  }
);
// ==================================================
// ADMIN DASHBOARD - STATISTICS
// ==================================================

app.get("/api/admin/stats", requireAdmin, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments();

    const pendingOrders = await Order.countDocuments({
      status: "Pending",
    });

    const allOrders = await Order.find();

    const totalOrderValue = allOrders.reduce(
      (sum, order) => sum + (Number(order.total) || 0),
      0
    );

    res.json({
      totalOrders,
      totalUsers,
      pendingOrders,
      totalOrderValue,
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to load statistics",
    });
  }
});

// ==================================================
// ADMIN - GET ALL ORDERS
// ==================================================

app.get("/api/admin/orders", requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });

    res.json({ orders });

  } catch (error) {
    res.status(500).json({
      message: "Failed to load orders",
    });
  }
});
 // ==================================================
 // ADMIN - UPDATE ORDER STATUS
 // ==================================================

 app.patch("/api/admin/orders/:orderId/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update order status",
    });
  }
});
// ==================================================
// REVIEWS - GET ALL REVIEWS
// ==================================================

app.get("/api/reviews", async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load reviews",
    });
  }
});

// ==================================================
// REVIEWS - ADD REVIEW
// ==================================================

app.post(
  "/api/reviews",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    try {
      const { text } = req.body;

      if (
        typeof text !== "string" ||
        !text.trim() ||
        text.trim().length > 500
      ) {
        return res.status(400).json({
          message: "Please enter a valid review",
        });
      }

      const review = await Review.create({
        userId: req.user._id,
        name: req.user.name,
        text: text.trim(),
      });

      res.status(201).json({ review });
    } catch (error) {
      res.status(500).json({
        message: "Failed to add review",
      });
    }
  }
);

// ==================================================
// REVIEWS - LIKE / UNLIKE
// ==================================================

app.patch(
  "/api/reviews/:id/like",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    try {
      const review = await Review.findById(req.params.id);

      if (!review) {
        return res.status(404).json({
          message: "Review not found",
        });
      }

      const userId = req.user._id;

      const alreadyLiked = review.likes.some(
        (id) => id.equals(userId)
      );

      if (alreadyLiked) {
        review.likes.pull(userId);
      } else {
        review.likes.addToSet(userId);
      }

      await review.save();

      res.json({ review });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update like",
      });
    }
  }
);

// ==================================================
// ADMIN - REPLY TO REVIEW
// ==================================================

app.patch(
  "/api/admin/reviews/:id/reply",
  requireAdmin,
  async (req, res) => {
    try {
      const { reply } = req.body;

      if (
        typeof reply !== "string" ||
        !reply.trim() ||
        reply.trim().length > 500
      ) {
        return res.status(400).json({
          message: "Please enter a valid reply",
        });
      }

      const review = await Review.findByIdAndUpdate(
        req.params.id,
        { adminReply: reply.trim() },
        { new: true, runValidators: true }
      );

      if (!review) {
        return res.status(404).json({
          message: "Review not found",
        });
      }

      res.json({ review });
    } catch (error) {
      res.status(500).json({
        message: "Failed to reply",
      });
    }
  }
);

// ==================================================
// ADMIN - DELETE REVIEW
// ==================================================

app.delete(
  "/api/admin/reviews/:id",
  requireAdmin,
  async (req, res) => {
    try {
      const review = await Review.findByIdAndDelete(
        req.params.id
      );

      if (!review) {
        return res.status(404).json({
          message: "Review not found",
        });
      }

      res.json({
        message: "Review deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to delete review",
      });
    }
  }
);
// ==================================================
// CHAT - GET USERS
// ==================================================

app.get(
  "/api/chat/users",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    try {
      const users = await User.find({
        _id: { $ne: req.user._id },
      })
        .select("_id name")
        .sort({ name: 1 });

      res.json({ users });

    } catch (error) {
      console.error("Chat users error:", error);

      res.status(500).json({
        message: "Failed to load users",
      });
    }
  }
);


// ==================================================
// CHAT - GET MESSAGES
// ==================================================

app.get(
  "/api/chat/:userId",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    try {
      const currentUser = req.user._id;
      const otherUser = req.params.userId;

      if (!mongoose.isValidObjectId(otherUser)) {
        return res.status(400).json({
          message: "Invalid user ID",
        });
      }

      const messages = await Message.find({
        $or: [
          {
            sender: currentUser,
            receiver: otherUser,
          },
          {
            sender: otherUser,
            receiver: currentUser,
          },
        ],
      }).sort({ createdAt: 1 });

      const decryptedMessages = messages.map((message) => ({
        ...message.toObject(),
        text: decryptMessage(message.text),
      }));
      
      res.json({ messages: decryptedMessages });
    } catch (error) {
      console.error("Chat messages error:", error);

      res.status(500).json({
        message: "Failed to load messages",
      });
    }
  }
);


// ==================================================
// CHAT - SEND MESSAGE
// ==================================================

app.post(
  "/api/chat",
  passport.authenticate("jwt", { session: false }),
  async (req, res) => {
    try {
      const { receiver, text } = req.body;

      if (
        !mongoose.isValidObjectId(receiver) ||
        typeof text !== "string" ||
        !text.trim() ||
        text.trim().length > 1000
      ) {
        return res.status(400).json({
          message: "Invalid message",
        });
      }

      if (receiver === req.user._id.toString()) {
        return res.status(400).json({
          message: "Cannot message yourself",
        });
      }

      const receiverUser = await User.findById(receiver);

      if (!receiverUser) {
        return res.status(404).json({
          message: "User not found",
        });
      }
      if (typeof text !== "string" ||
      !text.trim() ||
      text.trim().length > 1000) {
    return res.status(400).json({
      message: "Invalid message text",
    });
  }
  
  const message = await Message.create({
    sender: req.user._id,
    receiver,
    text: encryptMessage(text.trim()),
  });

  res.status(201).json({
    message: {
      ...message.toObject(),
      text: decryptMessage(message.text),
    },
  });
    } catch (error) {
      console.error("Send message error:", error);

      res.status(500).json({
        message: "Failed to send message",
      });
    }
  }
);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});