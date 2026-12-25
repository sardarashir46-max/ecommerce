import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models.js";
import { protect } from "../middleware.js";
const router = Router();
const tokenFor = user => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
const safe = user => ({ id: user._id, fullName: user.fullName, email: user.email, phoneNumber: user.phoneNumber, address: user.address, role: user.role });
router.post("/register", async (req, res, next) => {
  try {
    const { fullName, email, phoneNumber, password } = req.body;
    if (!fullName || !email || !password || password.length < 8) return res.status(400).json({ message: "Name, email and a password of at least 8 characters are required." });
    if (await User.findOne({ email })) return res.status(409).json({ message: "An account with this email already exists." });
    const user = await User.create({ fullName, email, phoneNumber, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: tokenFor(user), user: safe(user) });
  } catch (e) { next(e); }
});
router.post("/admin-access", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const allowedEmail = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    if (!allowedEmail || email !== allowedEmail) {
      return res.status(401).json({ message: "Admin email is not authorized." });
    }

    // The configured admin email is the sole allow-listed identity for this
    // email-only test admin flow. Ensure its database record has the admin role.
    const user = await User.findOneAndUpdate(
      { email: allowedEmail },
      {
        $set: { role: "admin", isActive: true },
        $setOnInsert: {
          fullName: "Store Admin",
          email: allowedEmail,
          password: await bcrypt.hash((await import("node:crypto")).randomBytes(32).toString("hex"), 12)
        }
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.json({ token: tokenFor(user), user: safe(user) });
  } catch (e) { next(e); }
});
router.post("/login", async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select("+password");
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) return res.status(401).json({ message: "Email or password is incorrect." });
    if (user.isActive === false) return res.status(403).json({ message: "Your account has been disabled. Contact support." });
    res.json({ token: tokenFor(user), user: safe(user) });
  } catch (e) { next(e); }
});
router.get("/me", protect, (req, res) => res.json({ user: safe(req.user) }));
router.put("/profile", protect, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { fullName: req.body.fullName, phoneNumber: req.body.phoneNumber, address: req.body.address }, { new: true, runValidators: true });
    res.json({ user: safe(user) });
  } catch (e) { next(e); }
});
export default router;
