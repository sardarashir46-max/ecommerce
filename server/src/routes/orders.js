import { Router } from "express";
import { Cart, Order, Product, Payment } from "../models.js";
import { protect } from "../middleware.js";
import mongoose from "mongoose";
const router = Router(); router.use(protect);
router.post("/", async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ customerId: req.user._id }).populate("items.productId");
    const requested = Array.isArray(req.body.items) && req.body.items.length
      ? req.body.items.map(line => ({ productId: line.productId || line._id, quantity: Number(line.quantity), size: line.size || "" }))
      : (cart?.items || []).map(line => ({ productId: line.productId?._id, quantity: Number(line.quantity), size: line.size || "" }));
    if (!requested.length) return res.status(400).json({ message: "Your cart is empty." });
    const method = req.body.paymentMethod === "ONLINE" ? "ONLINE" : "COD";
    if (method === "ONLINE") return res.status(400).json({ message: "Online payment is not available yet. Please choose Cash on Delivery." });
    const inputShipping = req.body.shipping || {};
    if (![inputShipping.fullName, inputShipping.phone, inputShipping.address, inputShipping.city].every(value => typeof value === "string" && value.trim())) {
      return res.status(400).json({ message: "Please complete your name, phone, address and city before placing the order." });
    }
    const shipping = {
      fullName: inputShipping.fullName.trim(),
      phone: inputShipping.phone.trim(),
      address: inputShipping.address.trim(),
      city: inputShipping.city.trim(),
      postalCode: typeof inputShipping.postalCode === "string" ? inputShipping.postalCode.trim() : ""
    };
    const items = [];
    for (const line of requested) {
      if (!mongoose.isValidObjectId(line.productId) || !Number.isInteger(line.quantity) || line.quantity < 1) {
        return res.status(400).json({ message: "Your bag has an invalid or outdated item. Please remove it and add the product again." });
      }
      const p = await Product.findOne({ _id: line.productId, active: true });
      if (!p || p.stockQuantity < line.quantity) return res.status(400).json({ message: `${p?.name || "A product"} is out of stock.` });
      items.push({ productId: p._id, name: p.name, imageURL: p.imageURL, price: p.price, quantity: line.quantity, size: line.size });
    }
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const shippingFee = subtotal >= 10000 ? 0 : 250;
    const order = await Order.create({ customerId: req.user._id, items, shipping, subtotal, shippingFee, totalAmount: subtotal + shippingFee, paymentMethod: method, paymentStatus: "Pending", orderStatus: "Pending" });
    if (method === "COD") {
      for (const item of items) await Product.findByIdAndUpdate(item.productId, { $inc: { stockQuantity: -item.quantity } });
    }
    await Payment.create({ orderId: order._id, amount: order.totalAmount, paymentMethod: method, paymentStatus: "Pending" });
    if (cart) { cart.items = []; await cart.save(); }
    res.status(201).json({ order, message: method === "COD" ? "Order placed successfully." : "Order created. Connect a payment provider to complete online payment." });
  } catch (e) { next(e); }
});
router.get("/mine", async (req, res, next) => { try { res.json(await Order.find({ customerId: req.user._id }).sort({ createdAt: -1 })); } catch (e) { next(e); } });
router.get("/:id", async (req, res, next) => { try { const order = await Order.findOne({ _id: req.params.id, customerId: req.user._id }); if (!order) return res.status(404).json({ message: "Order not found." }); res.json(order); } catch (e) { next(e); } });
export default router;
