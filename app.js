const express=require("express");
const app=express();
const cookieParser=require("cookie-parser");
const reviewRoutes=require("./backend/src/routes/reviewRoutes")
const CartRoutes=require("./backend/src/routes/CartRoutes")
const authRoutes=require("./backend/src/routes/authRoute");
const productRoutes=require("./backend/src/routes/productRoutes");
const errorHandler=require("./backend/src/middlewares/errorHandler");
const wishlistRoutes=require("./backend/src/routes/wishlistRoutes");
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth",authRoutes);
app.use("/api/reviews",reviewRoutes);
app.use("/api/products",productRoutes);
app.use("/api/cart",CartRoutes);
app.use("/api/wishlist",wishlistRoutes);
app.get("/health",(req,res)=>{
    res.json({status:"ok"});
});
//404 koi route match nahi hua
app.use((req,res,next)=>{
    const err=new Error(`Route not found${req.originalUrl}`);
    err.statusCode=404;
    next(err);
});
app.use(errorHandler);
module.exports=app;