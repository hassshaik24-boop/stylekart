const mongoose=require("mongoose");
const couponSchema=new mongoose.Schema({
    code:{
        type:String,
        trim:true,
        unique:true,
        uppercase:true,
        required:[true,"Coupon requried"]
    },
    discountType:{
        type:String,
        enum:["percentage","flat"],
        required:[true, "Discount type is required"]
    },
    discountValue:{
        type:Number,
        required:[true,"Discount type is Required"],
        min:[0,"Discount value cannot be negative"],
        validate:{
          validator: function(value) {
      if (this.discountType === "percentage") {
        return value <= 100;
      }
      return true;
    },
    message: "Percentage discount cannot exceed 100"
  }  
    },
    maxDiscount:{
        type:Number,
        min:0,
        default:null
    },
    minOrderAmount: {
  type: Number,
  min: 0,
  default: 0
},
   expiresAt: {
  type: Date,
  required: [true, "Coupon expiry date is required"]
},
usageLimit: {
  type: Number,
  required: [true, "Usage limit is required"],
  min: 1
},

usedCount: {
  type: Number,
  default: 0,
  min: 0
},
isActive:
{
    type:Boolean,
    default:true
}
},{timestamps:true});
module.exports = mongoose.model("Coupon", couponSchema);