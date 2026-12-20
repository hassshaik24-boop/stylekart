const Wishlist=require("../models/Wishlist");
const Product = require("../models/Product");
const { findOneAndUpdate } = require("../models/UserModel");
const addToWishlist=async(req,res,next)=>{
    try{
const {productId}=req.params;
const product=await Product.findOne({_id:productId,isActive:true});
if(!product){
return res.status(404).json({ success: false, message: "Product not found" });
    }
const wishlist=await Wishlist.findOneAndUpdate(
    {user:req.user.id},
    {$addToSet:{products:productId}},//for avoiding dupliction
    {upsert:true,new :true}//if no wishlist create it
);
return res.status(200).json({ success: true, message: "Added to wishlist", wishlist });
    }catch(err){
        next(err);
    }
}
const getWishlist=async(req,res,next)=>{
    try{
const wishlist=await Wishlist.findOne({user:req.user.id}).populate("products", "name images price discountPrice isActive");
if(!wishlist){
 return res.status(200).json({ success: true, products: [] });
    }
    //deleted ,inactive skip
  const products = wishlist.products.filter((p) => p && p.isActive);
    return res.status(200).json({ success: true, products });

    }catch(err){
        next(err);
    }
}
const removeFromWishlist=async(req,res,next)=>{
    try{
const{productId}=req.params;
await findOneAndUpdate(
    {user:req.user.id},
    {$pull:{products:productId}}
);
return res.status(200).json({ success: true, message: "Removed from wishlist" });
  } catch (err) {
next(err);
    }
};
module.exports = { addToWishlist, getWishlist, removeFromWishlist };