const mongoose=require("mongoose");
const { validate } = require("./UserModel");
const CartItemSchema=new mongoose.Schema({
    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
        required:[true,"Product is required"]
    },
    varientId:{
        type: mongoose.Schema.Types.ObjectId,
      required: [true, "Variant is required"],
    },
    quantity:{
        type:Number,
        required:true,
        min:[1,"Quantity must be at least 1"],
        validate:{
            validator:Number.isInteger,
            message:"Quantity must be a whole number"
        }
    }
},{_id:false});
const cartSchema=new mongoose.Schema({
    user:{//unique user 
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        unique:true
    },
    items:{
        type:[CartItemSchema],
        default:[],
    }

},{timestamps:true});