const mongoose = require("mongoose");
// Variant Schema //s size ke color stock kitne hai 
//m size ke blue color stock kitne hai
const variantSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      required: [true, "Size is required"],
      enum: ["XS", "S", "M", "L", "XL", "XXL"],
    },
    color: {
      type: String,
      required: [true, "Color is required"],
      trim: true,
      lowercase: true, // "Blue" aur "blue" same maane jaye
    },
    stock: {
      type: Number,
      required: [true, "Stock is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a whole number",
      },
    },
  },
  { _id: false } // variant ko alag _id ki zarurat nahi
);

// Product Schema
const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true
    },
    description: {
        type: String,
        required: [true, "Product description is required"]
    },
    brand: {
        type: String,
        required: [true, "Brand is required"],
        trim: true
    },
    category: {
        type: String,
        required: [true, "Category is required"],
        enum: ["men", "women", "kids"]
    },
    price: {
        type: Number,
        required: [true, "Price is required"],
        min: [0, "Price cannot be negative"]
    },
    discountPrice: {
        type: Number,
        min: [0, "Discount price cannot be negative"],
        validate: {
            validator: function(value) {
                return value === undefined || value < this.price;
            },
            message: "Discount price must be less than original price"
        }
    },
    images: {
        type: [String],
        required: true,
        validate: {
            validator: function(value) {
                return value.length > 0;
            },
            message: "At least one product image is required"
        }
    },
    variants: {
        type: [variantSchema],
        required: true,
        validate: {
            validator: function(value) {
                return value.length > 0;
            },
            message: "At least one variant is required"
        }
    },
    slug: {
        type: String,
        required: [true, "Slug is required"],
        unique: true,
        trim: true,
        lowercase: true
    },//if admin nedds to inactive product 
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});
productSchema.index({category:1,price:1});
productSchema.index({isActive:1});
const Product = mongoose.model("Product", productSchema);

module.exports = Product;