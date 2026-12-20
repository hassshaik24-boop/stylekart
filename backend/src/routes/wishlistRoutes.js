const express=require("express");
const router=express.Router();
const{addToWishlist,getWishlist,removeFromWishlist}=require("../controllers/wishlistController");
const authMiddleware=require("../middlewares/authMiddleware");
router.get("/",authMiddleware,getWishlist);
router.post("/:productId", authMiddleware, addToWishlist);
router.delete("/:productId", authMiddleware, removeFromWishlist);
module.exports=router;