const mongoose=require("mongoose");
const reviewSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    product:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
        required:true
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot be more than 5"],
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number",
      },
    },
    comment:{
        type:String,
        trim:true,
        maxlength:[500,"Comment cannot be more than 500 characters "]
    }

},{timestamps:true});
reviewSchema.index({user:1,product:1},{unique:true});
reviewSchema.index({ product: 1, createdAt: -1 });
module.exports = mongoose.model("Review", reviewSchema);