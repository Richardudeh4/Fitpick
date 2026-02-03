import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import {HfInference, audioToAudio} from "@huggingface/inference";
import User from "./models/user.js";
import savedoutfit from "./models/savedoutfit.js";

dotenv.config();

const port = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb+srv://richardudeh03_db_user:0ZkzSGPlEZjfBmrv@cluster0.ecgfs5d.mongodb.net/").then(() => console.log("Connected to MongoDB")).catch((err) => console.log("Error connecting to MongoDB", err));
// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if(!token){
        return res.status(401).json({error: "Access token required"});
    }
    
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if(err) {
            return res.status(403).json({error: "Invalid or expired token"});
        }
        req.user = decoded;
        next();
    });
};


app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

app.post("/register", async(req,res) => {
    console.log("📝 Register endpoint hit");
    console.log("Request body:", req.body);
    try{
        const {email, password, username, gender, profileImage} = req.body;
        console.log("Extracted data:", {email, username, gender, hasPassword: !!password});
        
        if(!email || !password || !username || !gender){
            console.log("❌ Missing required fields");
            return res.status(400).json({error:"All fields are required"});
        }
        
        const existingUser = await User.findOne({email});
        if(existingUser) {
            console.log("❌ Email already exists:", email);
            return res.status(400).json({error:"Email already exists"});
        }
        const existingUserName= await User.findOne({username});
        if(existingUserName) {
            console.log("❌ Username already exists:", username);
            return res.status(400).json({error:"Username already exists"});
        }
        
        console.log("✅ Creating new user...");
        const user = new User({email, password, username, gender, profileImage, outfits:[]});
        await user.save();
        console.log("✅ User saved successfully:", user._id);
        
        const token = jwt.sign({id: user._id}, JWT_SECRET);
        console.log("✅ Token generated, sending response");
        res.status(201).json({token});
    }catch(error){
        console.log("❌ Error in register:", error.message);
        console.log("Full error:", error);
        res.status(500).json({error:error.message})
    }
});

app.post("/login", async(req, res) => {
    console.log("🔐 Login endpoint hit");
    console.log("Request body:", req.body);
    try{
        const {email, password} = req.body;
        console.log("Extracted data:", {email, hasPassword: !!password});
        
        if(!email || !password){
            console.log("❌ Missing email or password");
            return res.status(400).json({error:"Email and password are required"});
        }
        
        console.log("🔍 Looking for user with email:", email);
        const user = await User.findOne({email});
        if(!user) {
            console.log("❌ User not found:", email);
            return res.status(401).json({error:"Invalid credentials"});
        }
        
        console.log("✅ User found, comparing password...");
        const isPasswordValid = await user.comparePassword(password);
        if(!isPasswordValid){
            console.log("❌ Invalid password");
            return res.status(401).json({error:"Invalid credentials"});
        }
        
        console.log("✅ Password valid, generating token...");
        const token = jwt.sign({id: user._id}, JWT_SECRET);
        console.log("✅ Token generated, sending response");
        res.json({token});
    }
    catch(err){
        console.log("❌ Error in login:", err.message);
        console.log("Full error:", err);
        res.status(500).json({error:err.message});
    }
});


app.get("/me", authenticateToken, async(req, res) => {
try{
    const user = await User.findById(req.user.id).select("-password");
    if(!user) return res.status(404).json({error:"User not found"});
    res.json(user);
}
catch(err){
    res.status(500).json({error:err.message});
}
});

app.post("/save-outfit",authenticateToken,async(req, res) => {
    console.log("👕 Save outfit endpoint hit");
    console.log("Request body:", req.body);
    console.log("User ID:", req.user?.id);
    try{
        const {date, items, caption, occasion, visibility, isOotd}  = req.body;
        const userId = req.user.id;
        console.log("Extracted data:", {date, itemsCount: items?.length, caption, occasion, visibility, isOotd});
        
        let user = await User.findById(userId);
        if(!user){
            console.log("❌ User not found:", userId);
            return res.status(404).json({error:"User not found"});
        }
        console.log("✅ User found:", user._id);
        const itemsWithImages = items?.map((item) => {
            if(!item || typeof item !== "object"){
                console.warn("Invalid item skipped", item);
                return null; 
            }
            let imageUrl = item?.image;
            if(!imageUrl){
                console.warn("Missing image URL, skipping item", item);
                return null;
            }
            // Normalize type to match enum values
            let itemType = item.type?.toLowerCase();
            const validTypes = ["pants", "shoes", "shirt", "skirts"];
            if(!validTypes.includes(itemType)){
                console.warn("Invalid type, defaulting to 'shirt':", itemType);
                itemType = "shirt";
            }
        return {
            id: item?.id ?? 0,
            type: itemType,
            image: imageUrl,
            x: item.x ?? 0,
            y: item.y ?? 0,
        };
    })
    const validItems =  itemsWithImages.filter((item) => item !== null);
    console.log("Valid items count:", validItems.length);
    if(validItems.length === 0){
        console.log("❌ No valid items provided");
        return res.status(400).json({error:"No valid items provided"});
    }
    console.log("✅ Creating new outfit...");
    const newOutfit = new savedoutfit({
        userId: user._id,
        date,
        items: validItems,
        caption: caption || "",
        occasion: occasion || "",
        visibility: visibility || "Everyone",
        isOotd: isOotd || false,
    });
    await newOutfit.save();
    console.log("✅ Outfit saved:", newOutfit._id);
    user.outfits.push(newOutfit._id);
    await user.save();
    console.log("✅ User updated with new outfit");
    res.status(201).json({message:"Outfit saved successfully", outfit:newOutfit});
}
    catch(err){
        console.log("❌ Error saving outfit:", err.message);
        console.log("Full error:", err);
        res.status(500).json({error:"Internal server error", details:err.message});
    }
});

app.get("/save-outfit/user/:userId", authenticateToken, async(req, res) => {
    console.log("User ID:", req.user?.id);
    try{
        const userId = req.params.userId;
        if(req?.user?.id !== userId){
            return res.status(403).json({error:"Unauthorized access"});
        }
        const user = await User.findById(userId).populate("outfits");
        if(!user) return res.status(404).json({error:"User not found"});
        res.status(200).json(user?.outfits);
    }
    catch(error){
       console.error("Error fetching outfits", error);
       res.status(500).json({error:"Internal server error", details:error.message});
    }
});
// 0ZkzSGPlEZjfBmrvver