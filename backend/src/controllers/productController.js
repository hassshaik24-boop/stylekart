const Product=require("../models/Product");
const client=require("../config/redis");
const ALLOWED_UPDATE_FIELDS = [
  "name",
  "description",
  "brand",
  "category",
  "price",
  "discountPrice",
  "images",
  "variants",
];
function escapeRegex(text){
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

const SORT_OPTIONS={
    price_asc:{price:1,_id:1},
    price_desc:{price:-1,_id:1},
    newest:{createdAt:-1,_id:1}
}

//create product
const createProduct=async(req,res,next)=>{
try{
const{name,description,brand,category,price,discountPrice,images,variants,slug}=req.body;
const existingProduct=await Product.findOne({slug});
if(existingProduct){
    return res.status(409).json({
        success:false,
        message:"Product with this slug already exists"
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
        let page=Number(req.query.page);
        let limit=Number(req.query.limit);
        if(!Number.isInteger(page)||page<1)page=1;
        if (!Number.isInteger(limit) || limit < 1) limit = 10;
        if(limit>50)limit=50;
        const skip=(page-1)*limit;
        const filter={isActive:true};
        const { search } = req.query;

if (typeof search === "string" && search.trim()) {
  filter.name = { $regex: escapeRegex(search.trim()), $options: "i" };
}
const {category,minPrice,maxPrice,size,color}=req.query;
if(typeof category==="string" && category.trim()){
    filter.category=category.trim().toLowerCase();
}
const min=Number(minPrice);
const max=Number(maxPrice);
const priceFilter={};
if (minPrice !== undefined && Number.isFinite(min) && min>=0) priceFilter.$gte = min;
if (maxPrice !== undefined && Number.isFinite(max) && max>=0) priceFilter.$lte = max;
if (Object.keys(priceFilter).length > 0) filter.price = priceFilter;

// Size + color: ek hi variant me dono match hon
const variantMatch = {};
if (typeof size === "string" && size.trim()) variantMatch.size = size.trim().toUpperCase();
if (typeof color === "string" && color.trim()) variantMatch.color = color.trim().toLowerCase();
if (Object.keys(variantMatch).length > 0) filter.variants = { $elemMatch: variantMatch};

const {sort}=req.query;
const sortOption=SORT_OPTIONS[sort]||SORT_OPTIONS.newest;

const products = await Product.find(filter).sort(sortOption).skip(skip).limit(limit);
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
const key=`product:${id}`;
try{
const cached=await client.get(key);
if(cached){
    console.log("HIT");
    return res.status(200).json({success:true,product:JSON.parse(cached)});

}
}catch(redisErr){
console.error("Redis get failed:", redisErr.message);
}
console.log("MISS")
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
try{
await client.set(key,JSON.stringify(product),"EX",60)
}catch(redisErr){
console.error("Redis set failed:", redisErr.message);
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
const updateProduct=async(req,res,next)=>{
    const product=await Product.findOne({_id:id,isActive:true});
    if(!product){
        return res.status(404).json({ success: false, message: "Product not found" });
    }
    for(const field of ALLOWED_UPDATE_FIELDS){
        if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }
    await product.save();
    try{
await client.del(`product:${id}`);//deleting key value in redis
    }catch(err){
console.error("Redis del failed:", redisErr.message);

    }
}

//delete product
const deleteProduct=async(req,res,next)=>{
    try{
        const {id}=req.params;
       const product = await Product.findOne({ _id: id, isActive: true });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    product.isActive=false;
    await product.save();
     try {
      await client.del(`product:${id}`);
    } catch (redisErr) {
      console.error("Redis del failed:", redisErr.message);
    }
        return res.status(200).json({ success: true, message: "Product deleted successfully" });
}catch(err){
next(err);
}
}

module.exports={createProduct,getAllProducts,getProductById,updateProduct,deleteProduct};