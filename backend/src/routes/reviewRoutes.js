const express = require("express");
const router = express.Router();
const{createReview, getProductReviews}=require("../controllers/reviewController");
const authMiddleware = require("../middlewares/authMiddleware");
router.post("/",authMiddleware,createReview);
router.get("/product/:productId",getProductReviews)
module.exports=router;