const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { reserveStock, restoreStock } = require("../utils/inventory");
const ALLOWED_TRANSITIONS = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};
const createOrder = async (req, res, next) => {
  const reserved = []; // rollback ke liye yaad rakhna

  try {
    const { shippingAddress } = req.body;
    if (!shippingAddress || typeof shippingAddress !== "object") {
      return res.status(400).json({ success: false, message: "Shipping address is required" });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }
    // 1. Items + price snapshot, sab Product se
    const orderItems = [];
    let totalAmount = 0;
    for (const item of cart.items) {
      const product = await Product.findOne({ _id: item.product, isActive: true });
      const variant = product && product.variants.id(item.variantId);
      if (!variant) {
        return res.status(400).json({ success: false, message: "An item in your cart is no longer available" });
      }
      const price = product.discountPrice ?? product.price;
      totalAmount += price * item.quantity;
      orderItems.push({
        product: product._id,
        variantId: item.variantId,
        name: product.name,
        image: product.images[0],
        size: variant.size,
        color: variant.color,
        price,
        quantity: item.quantity,
      });
    }
    // 2. Stock reserve (atomic). Fail ho to pehle wale wapas.
    for (const oi of orderItems) {
      const ok = await reserveStock(oi.product, oi.variantId, oi.quantity);
      if (!ok) {
        for (const r of reserved) await restoreStock(r.product, r.variantId, r.quantity);
        return res.status(400).json({ success: false, message: `Not enough stock for ${oi.name}` });
      }
      reserved.push(oi);
    }
    // 3. Order banao. Fail ho to reserved stock wapas.
    let order;
    try {
      order = await Order.create({
        user: req.user.id,
        items: orderItems,
        totalAmount,
        shippingAddress,
      });
    } catch (err) {
      for (const r of reserved) await restoreStock(r.product, r.variantId, r.quantity);
      throw err;
    }
    // 4. Cart khaali
    cart.items = [];
    await cart.save();
    return res.status(201).json({ success: true, message: "Order created", order });
  } catch (err) {
    next(err);
  }
};
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (typeof status !== "string" || !(status in ALLOWED_TRANSITIONS)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (!ALLOWED_TRANSITIONS[order.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot move from ${order.status} to ${status}`,
      });
    }

    order.status = status;
    await order.save();

    return res.status(200).json({ success: true, message: "Status updated", order });
  } catch (err) {
    next(err);
  }
};
module.exports = { createOrder,updateOrderStatus };