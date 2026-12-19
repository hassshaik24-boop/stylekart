const express = require("express");
const router = express.Router();
const {addToCart,getCart,updateQuantity,removeItem}=require("../controllers/cartController");
const authMiddleware=require("../middlewares/authMiddleware");
router.post("/",authMiddleware,addToCart);
router.get("/",authMiddleware,getCart);
router.patch("/:varirentId",authMiddleware,updateQuantity);
router.delete("/:varientId",authMiddleware,removeItem);

module.exports=router;