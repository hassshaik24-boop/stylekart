const express=require("express");
const app=express();
const cookieParser=require("cookie-parser");
const CartRoutes=require("./backend/src/routes/CartRoutes")
const authRoutes=require("./backend/src/routes/authRoute");
const productRoutes=require("./backend/src/routes/productRoutes");
const errorHandler=require("./backend/src/middlewares/errorHandler")
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth",authRoutes);
app.use("/api/products",productRoutes);
app.use("/api/cart",CartRoutes)
app.get("/health",(req,res)=>{
    res.json({status:"ok"});
});
//404 koi route match nahi hua
app.use((req,res,next)=>{
    const err=new Error(`Route not found${req.originalUrl}`);
    err.statusCode=404;
    next(err);
})
console.log("Auth Routes:", typeof authRoutes);
console.log("Product Routes:", typeof productRoutes);
console.log("Error Handler:", typeof errorHandler);
app.use(errorHandler);
module.exports=app;