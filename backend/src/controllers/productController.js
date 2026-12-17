const Product=require("../models/Product");
//create product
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
//get all product
const getAllProducts=async(req,res,next)=>{
    try{
        //page=1&limit=10 in api
        let page=Number(req.query.page);
        let limit=Number(req.query.limit);
        if(!Number.isInteger(page)||page<1)page=1;
        if (!Number.isInteger(limit) || limit < 1) limit = 10;
        if(limit>50)limit=50;
        const skip=(page-1)*limit;
        const filter={isActive:true};
const products = await Product.find(filter).skip(skip).limit(limit);
    const totalProducts = await Product.countDocuments(filter);
    res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      totalProducts,
      count: products.length,
      products,
    });
  } catch (err) {
    next(err);
  }
}
//get product by id
const getProductById=async(req,res,next)=>{
    try{
const {id}=req.params;
const product=await Product.findOne({
    _id:id,
    isActive:true
});
if(!product){
    return res.status(404).json({
        success:false,
        message:"Product not found"
    });
}
return res.status(200).json({
    success: true,
            product
});

    }catch(err){
next(err);
    }
}
//update product
const updateProduct=async(req,rea,next)=>{
    try{
const {id}=req.params;
const product=await Product.findByIdAndUpdate({
    _id:id,
    isActive:true
},
{
    new:true,
    runValidators:TextTrackCue
});
if(!product){
     return res.status(404).json({
                success: false,
                message: "Product not found"
            });
}
return res.status(200).json({
    success:true,
    message:"Product Updated Succesfully"
})
    }catch(err){
next(err);
    }
}
//delete product
const deleteProduct=async(req,res,next)=>{
    try{
        const {id}=req.params;
        const product=await Product.findOneAndUpdate({
            _id:id,
            isActive:true
        },
    {
        isActive:false,
    },{new:true});
    if(!product){
        return res.status(404).json({
                success: false,
                message: "Product not found"
            });
    }
    return res.status(200).json({
        success:true,
        message:"Product not found"
    })
    }catch(err){
next(err);
    }
}
module.exports={createProduct,getAllProducts,getProductById,updateProduct,deleteProduct};