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
const getCart=async(req,res,next)=>{
    try{
const cart=await Cart.findOne({user:req.user.id}).populate(
    "items.product",
   " name images price discountPrice isActive"
);
if(!cart){
    return res.status(200).json({ success: true, cart: { items: [],subtotal:0,totalItems:0} });
}
let subtotal = 0;
let totalItems = 0;
const items=cart.items.filter((i)=>i.product && product.isActive).map((i)=>{
    const price=i.product.discountPrice ?? i.product.price;
    const lineTotal=price*i.quantity;
    subtotal+=lineTotal;
    totalItems+=i.quantity;
    return {
          product: i.product,
          variantId: i.variantId,
          quantity: i.quantity,
          price,
          lineTotal,
        };
})
  return res.status(200).json({
      success: true,
      cart: { items, subtotal, totalItems },
    });
 
    }catch(err){
next(err);
    }
}
const updateQuantity=async(req,res,next)=>{
    try{
const {varientId}=req.params;
const {quantity}=req.body;
if(!Number.isInteger(quantity) ||quantity<1){
     return res.status(400).json({ success: false, message: "Quantity must be a whole number, at least 1" });
}
const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" });
    }
    const item=cart.items.find((i)=>i.varientId.equals(varientId));
    if(!item){
        return res.json(404).json({success:false,message:"item not found"})
    }
    const product = await Product.findOne({ _id: item.product, isActive: true });
    const variant = product && product.variants.id(varientId);
    if (!variant) {
      return res.status(404).json({ success: false, message: "Product or variant no longer available" });
    }

    if (quantity > variant.stock) {
      return res.status(400).json({ success: false, message: `Only ${variant.stock} left in stock` });
    }
    item.quantity=quantity;
    await cart.save();
    }catch(err){
next(err);
    }
}
const removeItem=async(req,res,next)=>{
try{
const {varientId}=req.params;
const cart=await Cart.findOne({user:req.user.id});
if(!cart){
   return res.status(404).json({ success: false, message: "Cart not found" }); 
}
 
    const exists = cart.items.some((i) => i.variantId.equals(varientId));
    if (!exists) {
      return res.status(404).json({ success: false, message: "Item not in cart" });
    }
    cart.items=cart.items.filter((i)=>!i.variantId.equals(varientId));
    await cart.save();
}catch(err){
next(err);
}
}
module.exports={addToCart,getCart,updateQuantity,removeItem};