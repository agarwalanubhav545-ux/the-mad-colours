require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const nodemailer = require("nodemailer");
const Razorpay = require("razorpay");

const Order = require("./models/order");

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static(__dirname));

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

let otpStore = {};

// MongoDB Connect
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Error:", err));

// USER SCHEMA
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  password: String
});

const User = mongoose.model("User", userSchema);

// PRODUCT SCHEMA
const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  mrp: Number,
  stock: Number,
  image: String,
  sizes: String,
  description: String,

  badge: {
    type: String,
    default: "NEW"
  },

  rating: {
    type: Number,
    default: 4.8
  },

  featured: {
    type: Boolean,
    default: false
  }
});

const Product = mongoose.model("Product", productSchema);

// CART SCHEMA
const cartSchema = new mongoose.Schema({
  userEmail: String,
  items: [
    {
      productId: String,
      name: String,
      price: Number,
      image: String,
      qty: Number
    }
  ]
});

const Cart = mongoose.model("Cart", cartSchema);

// CHECK EMAIL
app.post("/check-email", async (req, res) => {
  try {
    const { email } = req.body;
    const userExists = await User.findOne({ email });
    res.json({ exists: !!userExists });
  } catch (error) {
    res.json({ exists: false });
  }
});

// SIGNUP
app.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.json({
        success: false,
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword
    });

    await user.save();

    res.json({
      success: true,
      message: "Account Created Successfully"
    });

  } catch (error) {
    console.log("Signup error:", error);
    res.json({
      success: false,
      message: "Error creating account"
    });
  }
});

// LOGIN
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.json({
        success: false,
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.json({
        success: false,
        message: "Wrong password"
      });
    }

    res.json({
      success: true,
      message: "Login Successful"
    });

  } catch (error) {
    console.log("Login error:", error);
    res.json({
      success: false,
      message: "Login Error"
    });
  }
});

// RESET OTP
app.post("/check-user-reset", async (req, res) => {
  try {
    const { email, phone } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.json({ exists: false });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    otpStore[email || phone] = {
      otp,
      expires: Date.now() + 5 * 60 * 1000
    };

    if (email) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "The Mad Colours Password Reset OTP",
        text: `Your OTP is ${otp}. It is valid for 5 minutes.`
      });
    }

    res.json({
      exists: true,
      message: "OTP sent successfully"
    });

  } catch (error) {
    console.log("OTP error:", error);
    res.json({
      exists: false,
      message: "Server error"
    });
  }
});

// VERIFY OTP
app.post("/verify-otp", (req, res) => {
  const { email, phone, otp } = req.body;

  const key = email || phone;
  const savedOtp = otpStore[key];

  if (!savedOtp) {
    return res.json({
      success: false,
      message: "OTP not found"
    });
  }

  if (Date.now() > savedOtp.expires) {
    return res.json({
      success: false,
      message: "OTP expired"
    });
  }

  if (savedOtp.otp !== otp) {
    return res.json({
      success: false,
      message: "Wrong OTP"
    });
  }

  res.json({
    success: true,
    message: "OTP verified"
  });
});

// RESET PASSWORD
app.post("/reset-password", async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    const user = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (!user) {
      return res.json({
        success: false,
        message: "User not found"
      });
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    res.json({
      success: true,
      message: "Password reset successfully"
    });

  } catch (error) {
    console.log("Reset error:", error);
    res.json({
      success: false,
      message: "Server error"
    });
  }
});

// ================= PRODUCTS =================

app.get("/products", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.log("Products fetch error:", error);
    res.json([]);
  }
});

app.post("/products", async (req, res) => {
  try {
    console.log("Product body:", req.body);

    const product = new Product({
      name: req.body.name,
      category: req.body.category,
      price: Number(req.body.price),
      mrp: Number(req.body.mrp || req.body.price),
      stock: Number(req.body.stock || 0),
      sizes: req.body.sizes || "",
      description: req.body.description || "",
      rating: Number(req.body.rating || 4.8),
      image: req.body.image
    });

    await product.save();

    res.json({
      success: true,
      message: "Product added successfully",
      product
    });

  } catch (error) {
    console.log("Product add error:", error);
    res.json({
      success: false,
      message: "Product add failed",
      error: error.message
    });
  }
});

app.get("/products/category/:category", async (req, res) => {
  try {
    const products = await Product.find({
      category: req.params.category
    }).sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    console.log("Category fetch error:", error);
    res.json([]);
  }
});

app.get("/product/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.json({
        success: false,
        message: "Product not found"
      });
    }

    res.json({
      success: true,
      product
    });

  } catch (error) {
    console.log("Single product error:", error);
    res.json({
      success: false,
      message: "Product fetch failed"
    });
  }
});

app.put("/products/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        category: req.body.category,
        price: Number(req.body.price),
        mrp: Number(req.body.mrp || req.body.price),
        stock: Number(req.body.stock || 0),
        sizes: req.body.sizes || "",
        description: req.body.description || "",
        rating: Number(req.body.rating || 4.8),
        image: req.body.image
      },
      { new: true }
    );

    res.json({
      success: true,
      message: "Product updated successfully",
      product
    });

  } catch (error) {
    console.log("Product update error:", error);
    res.json({
      success: false,
      message: "Product update failed"
    });
  }
});

app.delete("/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    console.log("Product delete error:", error);
    res.json({
      success: false,
      message: "Product delete failed"
    });
  }
});

// ================= CART =================

app.get("/cart/:email", async (req, res) => {
  try {
    let cart = await Cart.findOne({ userEmail: req.params.email });

    if (!cart) {
      cart = new Cart({
        userEmail: req.params.email,
        items: []
      });

      await cart.save();
    }

    res.json({
      success: true,
      cart
    });

  } catch (error) {
    console.log("Cart fetch error:", error);
    res.json({
      success: false,
      message: "Cart fetch failed"
    });
  }
});

app.post("/cart/add", async (req, res) => {
  try {
    const { userEmail, product } = req.body;

    if (!userEmail || !product) {
      return res.json({
        success: false,
        message: "Missing data"
      });
    }

    let cart = await Cart.findOne({ userEmail });

    if (!cart) {
      cart = new Cart({
        userEmail,
        items: []
      });
    }

    const existing = cart.items.find(
      item => item.productId === product.productId
    );

    if (existing) {
      existing.qty += 1;
    } else {
      cart.items.push({
        productId: product.productId,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        qty: 1
      });
    }

    await cart.save();

    res.json({
      success: true,
      cart
    });

  } catch (error) {
    console.log("Cart add error:", error);
    res.json({
      success: false,
      message: "Cart failed"
    });
  }
});

app.put("/cart/update", async (req, res) => {
  try {
    const { userEmail, productId, qty } = req.body;

    const cart = await Cart.findOne({ userEmail });

    if (!cart) {
      return res.json({
        success: false,
        message: "Cart not found"
      });
    }

    const item = cart.items.find(
      item => item.productId === productId
    );

    if (item) {
      item.qty = qty;
    }

    cart.items = cart.items.filter(item => item.qty > 0);

    await cart.save();

    res.json({
      success: true,
      cart
    });

  } catch (error) {
    console.log("Cart update error:", error);
    res.json({
      success: false,
      message: "Cart update failed"
    });
  }
});

app.delete("/cart/clear/:email", async (req, res) => {
  try {
    await Cart.findOneAndUpdate(
      { userEmail: req.params.email },
      { items: [] }
    );

    res.json({
      success: true,
      message: "Cart cleared"
    });

  } catch (error) {
    console.log("Cart clear error:", error);
    res.json({
      success: false,
      message: "Cart clear failed"
    });
  }
});

// ================= ORDERS =================

app.post("/order/place", async (req, res) => {
  try {
    const newOrder = new Order(req.body);
    await newOrder.save();

    res.json({
      success: true,
      message: "Order placed successfully",
      order: newOrder
    });

  } catch (error) {
    console.log("Order place error:", error);
    res.json({
      success: false,
      message: "Order failed",
      error: error.message
    });
  }
});

app.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ _id: -1 });

    res.json({
      success: true,
      orders
    });

  } catch (error) {
    console.log("Orders fetch error:", error);
    res.json({
      success: false,
      message: "Orders fetch failed"
    });
  }
});

app.put("/orders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({
      success: true,
      order: updatedOrder
    });

  } catch (error) {
    console.log("Order status update error:", error);
    res.json({
      success: false,
      message: "Status update failed"
    });
  }
});

app.get("/admin/stats", async (req, res) => {
  try {
    const orders = await Order.find();

    const totalOrders = orders.length;

    const totalRevenue = orders.reduce((sum, order) => {
      return sum + Number(order.totalAmount || 0);
    }, 0);

    const pendingOrders = orders.filter(order => order.status === "Pending").length;
    const deliveredOrders = orders.filter(order => order.status === "Delivered").length;
    const cancelledOrders = orders.filter(order => order.status === "Cancelled").length;

    const recentOrders = await Order.find().sort({ _id: -1 }).limit(5);

    res.json({
      success: true,
      totalOrders,
      totalRevenue,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      recentOrders
    });

  } catch (error) {
    console.log("Admin stats error:", error);
    res.json({
      success: false,
      message: "Stats fetch failed"
    });
  }
});

app.post("/track-order", async (req, res) => {
  try {
    const { query } = req.body;

    const orders = await Order.find({
      $or: [
        { phone: query },
        { email: query }
      ]
    }).sort({ _id: -1 });

    if (!orders || orders.length === 0) {
      return res.json({
        success: false,
        message: "No orders found"
      });
    }

    res.json({
      success: true,
      orders
    });

  } catch (error) {
    console.log("Track order error:", error);
    res.json({
      success: false,
      message: "Tracking failed"
    });
  }
});

// ================= RAZORPAY =================

app.post("/create-razorpay-order", async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: Number(amount) * 100,
      currency: "INR",
      receipt: "receipt_" + Date.now()
    };

    const order = await razorpay.orders.create(options);

    res.json({
      success: true,
      order
    });

  } catch (error) {
    console.log("Razorpay order error:", error);
    res.json({
      success: false,
      message: "Razorpay order creation failed"
    });
  }
});

// SERVER LAST MEIN HI RAKHNA
app.listen(5000, () => {
  console.log("Server Running on Port 5000");
});