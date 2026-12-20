const Product = require("../models/Product");

// Stock atomically ghatao. Stock kam ho to kuch update nahi hota.
async function reserveStock(productId, variantId, qty) {
  const result = await Product.updateOne(
    {
      _id: productId,
      isActive: true,
      variants: { $elemMatch: { _id: variantId, stock: { $gte: qty } } },
    },
    { $inc: { "variants.$.stock": -qty } }
  );

  // 1 = reserve ho gaya, 0 = stock kam tha (ya product/variant nahi mila)
  return result.modifiedCount === 1;
}

// Cancel ya payment fail hone par stock wapas badhao.
async function restoreStock(productId, variantId, qty) {
  const result = await Product.updateOne(
    { _id: productId, "variants._id": variantId },
    { $inc: { "variants.$.stock": qty } }
  );

  return result.modifiedCount === 1;
}

module.exports = { reserveStock, restoreStock };