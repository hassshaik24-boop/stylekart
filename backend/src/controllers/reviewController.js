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

// GET /api/reviews/product/:productId (public)
const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    let page = Number(req.query.page);
    let limit = Number(req.query.limit);
    if (!Number.isInteger(page) || page < 1) page = 1;
    if (!Number.isInteger(limit) || limit < 1) limit = 10;
    if (limit > 50) limit = 50;
    const skip = (page - 1) * limit;

    const objectId = new mongoose.Types.ObjectId(productId);

    // average + count, database se
    const stats = await Review.aggregate([
      { $match: { product: objectId } },
      { $group: { _id: null, avgRating: { $avg: "$rating" }, totalReviews: { $sum: 1 } } },
    ]);

    const avgRating = stats.length ? Math.round(stats[0].avgRating * 10) / 10 : 0;
    const totalReviews = stats.length ? stats[0].totalReviews : 0;

    const reviews = await Review.find({ product: objectId })
      .populate("user", "name") // email/password kabhi nahi
      .sort({ createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      avgRating,
      totalReviews,
      currentPage: page,
      totalPages: Math.ceil(totalReviews / limit),
      reviews,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createReview, getProductReviews };
