const nodemailer = require("nodemailer");
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static(__dirname));

let otpStore = {};

// MongoDB Connect

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));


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
  sizes: String,
  description: String,
  rating: Number,
  image: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Product = mongoose.model("Product", productSchema);


// CHECK EMAIL

app.post("/check-email", async (req, res) => {
  const { email } = req.body;

  const userExists = await User.findOne({ email });

  if(userExists){
    return res.json({
      exists:true
    });
  }

  res.json({
    exists:false
  });
});


// SIGNUP API

app.post("/signup", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password
    } = req.body;

    const userExists = await User.findOne({ email });

    if(userExists){
      return res.json({
        success:false,
        message:"User already exists"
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
      success:true,
      message:"Account Created Successfully"
    });

  } catch(error){
    console.log(error);

    res.json({
      success:false,
      message:"Error creating account"
    });
  }
});


// CHECK USER RESET + SEND OTP

app.post("/check-user-reset", async (req, res) => {
  try {
    const { email, phone } = req.body;

    const user = await User.findOne({
      email: email
    });

    if(!user){
      return res.json({
        exists:false
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    otpStore[email || phone] = {
      otp,
      expires: Date.now() + 5 * 60 * 1000
    };

    if(email){
      const transporter = nodemailer.createTransport({
        service:"gmail",
        auth:{
          user:process.env.EMAIL_USER,
          pass:process.env.EMAIL_PASS
        }
      });

      await transporter.sendMail({
        from:process.env.EMAIL_USER,
        to:email,
        subject:"The Mad Colours Password Reset OTP",
        text:`Your OTP is ${otp}. It is valid for 5 minutes.`
      });
    }

    res.json({
      exists:true,
      message:"OTP sent successfully"
    });

  } catch(error){
    console.log(error);

    res.json({
      exists:false,
      message:"Server error"
    });
  }
});


// VERIFY OTP

app.post("/verify-otp", (req, res) => {
  const { email, phone, otp } = req.body;

  const key = email || phone;
  const savedOtp = otpStore[key];

  if(!savedOtp){
    return res.json({
      success:false,
      message:"OTP not found"
    });
  }

  if(Date.now() > savedOtp.expires){
    return res.json({
      success:false,
      message:"OTP expired"
    });
  }

  if(savedOtp.otp !== otp){
    return res.json({
      success:false,
      message:"Wrong OTP"
    });
  }

  res.json({
    success:true,
    message:"OTP verified"
  });
});


// RESET PASSWORD

app.post("/reset-password", async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    const user = await User.findOne({
      $or: [
        { email: email },
        { phone: phone }
      ]
    });

    if(!user){
      return res.json({
        success:false,
        message:"User not found"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;

    await user.save();

    res.json({
      success:true,
      message:"Password reset successfully"
    });

  } catch(error){
    console.log(error);

    res.json({
      success:false,
      message:"Server error"
    });
  }
});


// LOGIN API

app.post("/login", async (req, res) => {
  try {
    const {
      email,
      password
    } = req.body;

    const user = await User.findOne({ email });

    if(!user){
      return res.json({
        success:false,
        message:"User not found"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if(!isMatch){
      return res.json({
        success:false,
        message:"Wrong password"
      });
    }

    res.json({
      success:true,
      message:"Login Successful"
    });

  } catch(error){
    console.log(error);

    res.json({
      success:false,
      message:"Login Error"
    });
  }
});


// ================= PRODUCT APIs =================


// GET ALL PRODUCTS

app.get("/products", async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1
    });

    res.json(products);

  } catch(error){
    console.log(error);
    res.json([]);
  }
});


// GET PRODUCTS BY CATEGORY

app.get("/products/category/:category", async (req, res) => {
  try {
    const category = req.params.category;

    const products = await Product.find({
      category: category
    }).sort({
      createdAt: -1
    });

    res.json(products);

  } catch(error){
    console.log(error);
    res.json([]);
  }
});


// ADD PRODUCT

app.post("/products", async (req, res) => {
  try {
    const product = new Product({
      name:req.body.name,
      category:req.body.category,
      price:Number(req.body.price),
      mrp:Number(req.body.mrp || req.body.price),
      stock:Number(req.body.stock),
      sizes:req.body.sizes,
      description:req.body.description || "",
      rating:Number(req.body.rating || 4.8),
      image:req.body.image
    });

    await product.save();

    res.json({
      success:true,
      message:"Product added successfully",
      product
    });

  } catch(error){
    console.log(error);

    res.json({
      success:false,
      message:"Product add failed"
    });
  }
});


// UPDATE PRODUCT

app.put("/products/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name:req.body.name,
        category:req.body.category,
        price:Number(req.body.price),
        mrp:Number(req.body.mrp || req.body.price),
        stock:Number(req.body.stock),
        sizes:req.body.sizes,
        description:req.body.description || "",
        rating:Number(req.body.rating || 4.8),
        image:req.body.image
      },
      {
        new:true
      }
    );

    res.json({
      success:true,
      message:"Product updated successfully",
      product
    });

  } catch(error){
    console.log(error);

    res.json({
      success:false,
      message:"Product update failed"
    });
  }
});


// DELETE PRODUCT

app.delete("/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);

    res.json({
      success:true,
      message:"Product deleted successfully"
    });

  } catch(error){
    console.log(error);

    res.json({
      success:false,
      message:"Product delete failed"
    });
  }
});


// SERVER

app.listen(5000, () => {
  console.log("Server Running on Port 5000");
});