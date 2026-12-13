const express=require("express");
const router=express.Router();
const {createProduct,getAllProducts,getProductById}=require("../controllers/productController");
const authMiddleware=require("../middlewares/authMiddleware");
const authorize=require("../middlewares/authorize");
router.post("/",authMiddleware,authorize("admin"),createProduct);
router.get("/",getAllProducts);
router.get("/:id",getProductById);