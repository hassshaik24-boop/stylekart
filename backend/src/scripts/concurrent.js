require("dotenv").config();
const mongoose = require("mongoose");
const { reserveStock } = require("../utils/inventory");
const PRODUCT_ID = "yahan_product_id";
const VARIANT_ID = "yahan_variant_id";
async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  // 10 requests EK SAATH
  const results = await Promise.all(
    Array.from({ length: 10 }, () => reserveStock(PRODUCT_ID, VARIANT_ID, 1))
  );

  const success = results.filter(Boolean).length;
  console.log("true:", success, "false:", results.length - success);

  await mongoose.disconnect();
}

run().catch(console.error);