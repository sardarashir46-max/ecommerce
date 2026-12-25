import { Router } from "express";
import { Cart, Product } from "../models.js";
import { protect } from "../middleware.js";
const router = Router();
router.use(protect);
router.get("/", async (req, res, next) => { try { const cart = await Cart.findOne({ customerId: req.user._id }).populate("items.productId"); res.json(cart || { items: [] }); } catch (e) { next(e); } });
router.post("/items", async (req, res, next) => {
  try {
    const { productId, quantity = 1, size = "" } = req.body;
    const product = await Product.findById(productId);
    if (!product || product.stockQuantity < quantity) return res.status(400).json({ message: "Product is unavailable in the requested quantity." });
    const cart = await Cart.findOneAndUpdate({ customerId: req.user._id }, { $setOnInsert: { customerId: req.user._id } }, { upsert: true, new: true });
    const item = cart.items.find(i => String(i.productId) === productId && i.size === size);
    if (item) item.quantity = Math.min(item.quantity + Number(quantity), product.stockQuantity);
    else cart.items.push({ productId, quantity: Number(quantity), size });
    await cart.save(); await cart.populate("items.productId"); res.json(cart);
  } catch (e) { next(e); }
});
router.patch("/items/:productId", async (req, res, next) => {
  try { const cart = await Cart.findOne({ customerId: req.user._id }); const item = cart?.items.id(req.body.itemId); if (!item) return res.status(404).json({ message: "Cart item not found." }); item.quantity = Math.max(1, Number(req.body.quantity)); await cart.save(); await cart.populate("items.productId"); res.json(cart); }
  catch (e) { next(e); }
});
router.delete("/items/:itemId", async (req, res, next) => { try { const cart = await Cart.findOne({ customerId: req.user._id }); if (cart) { cart.items.id(req.params.itemId)?.deleteOne(); await cart.save(); } res.json(cart || { items: [] }); } catch (e) { next(e); } });
export default router;
