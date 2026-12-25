import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { User, Category, Product } from "./models.js";
dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
const names = ["Men", "Women", "Kids", "Shoes", "Accessories"];
const cats = {};
for (const name of names) cats[name] = await Category.findOneAndUpdate({ name }, { name, slug: name.toLowerCase() }, { upsert: true, new: true });
await User.findOneAndUpdate({ email: "admin@velora.com" }, { fullName: "Velora Admin", email: "admin@velora.com", password: await bcrypt.hash("admin1234", 12), role: "admin" }, { upsert: true, new: true });
const demo = [
 ["Linen Blend Overshirt","Men",4290,18,"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900",true],
 ["Relaxed Tailored Trousers","Men",3890,24,"https://images.unsplash.com/photo-1516826957135-700deder4c4b?w=900",true],
 ["Sculpted Knit Top","Women",3290,16,"https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=900",true],
 ["Everyday Structured Tote","Accessories",2790,30,"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900",true],
 ["Minimal Leather Sneakers","Shoes",6490,12,"https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900",true],
 ["Soft Cotton Co-ord Set","Women",5990,10,"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900",false],
 ["Classic Kids Sweatshirt","Kids",2190,20,"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=900",false],
 ["Everyday Crossbody","Accessories",3490,14,"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900",false],
 ["Satin Evening Slip Dress","Women",7890,9,"https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=900",true],
 ["The Weekend Denim Jacket","Men",7290,11,"https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=900",true],
 ["Soft Leather Shoulder Bag","Accessories",5590,13,"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",false],
 ["Court Classic Trainers","Shoes",6990,17,"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",true],
 ["Textured Cotton Shirt","Men",4190,21,"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=900",false],
 ["Everyday Ribbed Tank","Women",2490,25,"https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=900",false],
 ["Little Explorer Set","Kids",3290,15,"https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=900",false],
 ["Sculpted Gold Hoops","Accessories",1990,28,"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=900",false]
];
for (const [name,cat,price,stock,imageURL,featured] of demo) await Product.findOneAndUpdate({ name }, { name, category: cats[cat]._id, price, stockQuantity: stock, imageURL, featured, description: "Thoughtfully selected style, made for everyday confidence. Designed with comfort, quality and versatility in mind.", sizes: ["XS","S","M","L","XL"], tags: [cat.toLowerCase(),"new-season"] }, { upsert: true, new: true });
console.log("Seed complete"); await mongoose.disconnect();
