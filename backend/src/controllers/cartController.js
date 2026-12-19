const Cart=require("../models/Cart");
const Product =require("../models/Product");
const addToCart=async(req,res,next)=>{
    try{//prodid=product,varient=size,color
const{productId,varientId,quantity}=req.body;
//quantity validation
if(!Number.isInteger(quantity)||quantity<1){
    return res.status(400).json({ success: false, message: "Quantity must be a whole number, at least 1" });
}
//prod validation
const product=await Product.findOne({
    _id:productId,
    isActive:true,
});
if(!product){
 return res.status(404).json({ success: false, message: "Product not found" });
    }
    //varient validation
const varient=await product.varients.id(varientId);
if(!varient){
return res.status(404).json({ success: false, message: "Variant not found" });
    }
    //if no cart for user
let cart=await Cart.findOne({user:req.user.id});
if(!cart){
    cart=new Cart({user:req.user.id,items:[]});
}
//same prod+varient already there 
const existing=cart.items.find((i)=>i.product.equals(productId) && i.varientId.equals(varientId));
const finalQty=existing ? existing.quantity+quantity:quantity;
 if (finalQty > varient.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${varient.stock} left in stock`,
      });
    }
    if (existing) {
      existing.quantity = finalQty;
    } else {
      cart.items.push({ product: productId, varientId, quantity });
    }
    await cart.save();
     return res.status(200).json({ success: true, message: "Added to cart", cart });
    }catch(err){
        next(err);
    }
}
module.exports={addToCart};