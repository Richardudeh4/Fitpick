import mongoose from "mongoose";
const savedOutfitSchema = new mongoose.Schema({
   userId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
   date: {type: String, required: true},
   items: [
    {
        id: {type: Number, required: false},
        type:{type: String,enum: [
            "pants", "shoes", "shirt", "skirts"
        ], required: true},
        image: {type:String, required: true},
        x: {type: Number, default:0},
        y: {type: Number, default:0},
    }
   ],
   caption: {type: String, default: ""},
   isOotd: {type: Boolean, default: false},
   occasion: {type: String, default: "casual"},
   visibility: {type: String, default: "Everyone"},
   createdAt: {type: Date, default: Date.now},
 });

 export default mongoose.model("SavedOutfit", savedOutfitSchema);