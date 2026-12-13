const Product=require("../models/Product");
const createProduct=async(req,res,next)=>{
try{
const{name,description,brand,category,price,discountPrice,images,variants,slug}=req.body;
const existingProduct=await Product.findOne({slug});
if(existingProduct){
    return res.status(409).json({
        success:false,
        message:"Product with this slug is already exists"
    });
}
const product=await Product.create({
    name,
    description,brand,
    category,
    price,
    discountPrice,
    images,
    variants,
    slug
});
res.status(201).json({
    success:true,
    message:"product Created Successfully",
    product
});
}catch(err){
next(err);
}
}
module.exports={createProduct};