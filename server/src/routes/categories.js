import { Router } from "express";
import { Category } from "../models.js";
import { protect, adminOnly } from "../middleware.js";
const router = Router();
router.get("/", async (_req, res, next) => { try { res.json(await Category.find().sort("name")); } catch (e) { next(e); } });
router.post("/", protect, adminOnly, async (req, res, next) => { try { const name = req.body.name?.trim(); res.status(201).json(await Category.create({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") })); } catch (e) { next(e); } });
router.put("/:id", protect, adminOnly, async (req, res, next) => { try { const name = req.body.name?.trim();
    if (!name) return res.status(400).json({ message: "Category name is required." });
    res.json(await Category.findByIdAndUpdate(req.params.id, { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") }, { new: true, runValidators: true })); } catch (e) { next(e); } });
router.delete("/:id", protect, adminOnly, async (req, res, next) => { try {
    const { Product } = await import("../models.js");
    if (await Product.exists({ category: req.params.id })) return res.status(409).json({ message: "Move or delete products in this category before deleting it." });
    await Category.findByIdAndDelete(req.params.id); res.json({ message: "Category deleted." });
  } catch (e) { next(e); } });
export default router;
