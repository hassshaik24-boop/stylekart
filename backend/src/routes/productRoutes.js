const express=require("express");
const router=express.Router();
const {createProduct}=require("../controllers/productController");
const authMiddleware=require("../middlewares/authMiddleware");
const authorize=require("../middlewares/authorize");
router.post("/",authMiddleware,authorize("admin"),createProduct);

