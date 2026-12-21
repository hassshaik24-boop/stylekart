const Review = require("../models/Review");
const Product = require("../models/Product");
const Order = require("../models/Order");
const createReview=async(req,res,next)=>{
try{
const{productId,comment,rating}=req.body;
 if (typeof productId !== "string") {
      return res.status(400).json({ success: false, message: "productId is required" });
    }
     if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be a whole number from 1 to 5" });
    }
const product=await Product.findOne({_id:productId,isActive:true});
 if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
//check if this user buyed this product
const bought = await Order.findOne({
      user: req.user.id,
      "items.product": productId,
      status: "delivered",
    });
    if (!bought) {
      return res.status(403).json({ success: false, message: "Only buyers can review this product" });
    }
const review=await Review.create({
    user:req.user.id,
    product:productId,
    rating,
    comment
});
 return res.status(201).json({ success: true, message: "Review added", review });
  }
catch(err){
next(err);
}
}
module.exports={createReview}