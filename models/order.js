const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  customerName: String,
  phone: String,
  email: String,
  address: String,
  city: String,
  state: String,
  pincode: String,
  paymentMethod: String,
  items: Array,

  totalAmount: {
    type: Number,
    default: 0
  },

  status: {
    type: String,
    default: "Pending"
  },

  paymentStatus: {
  type: String,
  default: "Pending"
},

  orderDate: String
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);