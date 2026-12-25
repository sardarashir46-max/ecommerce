import { Router } from "express";
import { Order, Product, User, Category } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
const router = Router(); router.use(protect, adminOnly);
router.get("/stats", async (_req, res, next) => {
  try {
    const [orders, products, customers, revenue] = await Promise.all([
      Order.countDocuments(), Product.countDocuments(), User.countDocuments({ role: "customer" }),
      Order.aggregate([{ $match: { paymentStatus: "Paid" } }, { $group: { _id: null, total: { $sum: "$totalAmount" } } }])
    ]);
    res.json({ orders, products, customers, revenue: revenue[0]?.total || 0 });
  } catch (e) { next(e); }
});
router.get("/products", async (_req, res, next) => { try { res.json(await Product.find().populate("category", "name slug").sort({ createdAt: -1 })); } catch (e) { next(e); } });
router.get("/orders", async (_req, res, next) => { try { res.json(await Order.find().populate("customerId", "fullName email").sort({ createdAt: -1 })); } catch (e) { next(e); } });
router.patch("/orders/:id/status", async (req, res, next) => {
  try {
    const allowed = ["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled", "Payment Failed"];
    if (!allowed.includes(req.body.orderStatus)) return res.status(400).json({ message: "Invalid order status." });
    res.json(await Order.findByIdAndUpdate(req.params.id, { orderStatus: req.body.orderStatus }, { new: true }));
  } catch (e) { next(e); }
});
router.get("/users", async (_req, res, next) => { try { res.json(await User.find().select("-password").sort({ createdAt: -1 })); } catch (e) { next(e); } });
router.patch("/users/:id/status", async (req, res, next) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: "customer" },
      { isActive: Boolean(req.body.isActive) },
      { new: true, runValidators: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "Customer account not found." });
    res.json(user);
  } catch (e) { next(e); }
});
router.get("/categories", async (_req, res, next) => { try { res.json(await Category.find()); } catch (e) { next(e); } });
export default router;
