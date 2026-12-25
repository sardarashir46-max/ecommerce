import mongoose from "mongoose";
const { Schema, model } = mongoose;
const userSchema = new Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phoneNumber: { type: String, default: "" },
  password: { type: String, required: true, select: false },
  address: { type: String, default: "" },
  role: { type: String, enum: ["customer", "admin"], default: "customer" },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
const categorySchema = new Schema({ name: { type: String, required: true, unique: true }, slug: { type: String, unique: true } }, { timestamps: true });
const productSchema = new Schema({
  name: { type: String, required: true, trim: true },
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, default: 0 },
  stockQuantity: { type: Number, default: 0, min: 0 },
  imageURL: { type: String, default: "" },
  sizes: [{ type: String }],
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  tags: [{ type: String }]
}, { timestamps: true });
const cartSchema = new Schema({ customerId: { type: Schema.Types.ObjectId, ref: "User", unique: true }, items: [{ productId: { type: Schema.Types.ObjectId, ref: "Product" }, quantity: Number, size: String }] }, { timestamps: true });
const orderSchema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  items: [{ productId: { type: Schema.Types.ObjectId, ref: "Product" }, name: String, imageURL: String, price: Number, quantity: Number, size: String }],
  shipping: { fullName: String, phone: String, address: String, city: String, postalCode: String },
  subtotal: Number, shippingFee: Number, totalAmount: Number,
  paymentMethod: { type: String, enum: ["COD", "ONLINE"], default: "COD" },
  paymentStatus: { type: String, enum: ["Pending", "Paid", "Failed"], default: "Pending" },
  orderStatus: { type: String, enum: ["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled", "Payment Failed"], default: "Pending" }
}, { timestamps: true });
const paymentSchema = new Schema({ orderId: { type: Schema.Types.ObjectId, ref: "Order" }, amount: Number, paymentMethod: String, transactionId: String, paymentStatus: String }, { timestamps: true });
export const User = model("User", userSchema);
export const Category = model("Category", categorySchema);
export const Product = model("Product", productSchema);
export const Cart = model("Cart", cartSchema);
export const Order = model("Order", orderSchema);
export const Payment = model("Payment", paymentSchema);
