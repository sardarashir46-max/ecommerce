import { Router } from "express";
import { Product } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
const router = Router();
router.get("/", async (req, res, next) => {
  try {
    const { q, category, sort, featured } = req.query;
    const filter = { active: true };
    if (q) filter.$or = [{ name: new RegExp(q, "i") }, { description: new RegExp(q, "i") }, { tags: new RegExp(q, "i") }];
    if (category) filter.category = category;
    if (featured === "true") filter.featured = true;
    const sortMap = { price_low: { price: 1 }, price_high: { price: -1 }, newest: { createdAt: -1 } };
    const products = await Product.find(filter).populate("category", "name slug").sort(sortMap[sort] || { featured: -1, createdAt: -1 });
    res.json(products);
  } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try { const p = await Product.findById(req.params.id).populate("category", "name"); if (!p || !p.active) return res.status(404).json({ message: "Product not found." }); res.json(p); }
  catch (e) { next(e); }
});
router.post("/", protect, adminOnly, async (req, res, next) => { try { res.status(201).json(await Product.create(req.body)); } catch (e) { next(e); } });
router.put("/:id", protect, adminOnly, async (req, res, next) => { try { res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })); } catch (e) { next(e); } });
router.delete("/:id", protect, adminOnly, async (req, res, next) => { try { await Product.findByIdAndDelete(req.params.id); res.json({ message: "Product deleted." }); } catch (e) { next(e); } });
export default router;
