const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { reserveStock, restoreStock } = require("../utils/inventory");
const ALLOWED_TRANSITIONS = {
  pending: ["paid", ],
  paid: ["shipped", ],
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
// GET /api/orders
const getMyOrders = async (req, res, next) => {
  try {
    let page = Number(req.query.page);
    let limit = Number(req.query.limit);
    if (!Number.isInteger(page) || page < 1) page = 1;
    if (!Number.isInteger(limit) || limit < 1) limit = 10;
    if (limit > 50) limit = 50;
    const skip = (page - 1) * limit;

    const filter = { user: req.user.id }; // sirf apne orders

    const orders = await Order.find(filter)
      .sort({ createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(limit);
    const totalOrders = await Order.countDocuments(filter);

    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalOrders / limit),
      totalOrders,
      orders,
    });
  } catch (err) {
    next(err);
  }
};
// GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    // user bhi filter me: dusre ka order nahi dikhega
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.status(200).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};
const cancleOrder=async(req,res,next)=>{
  try{
const order=await Order.findOneAndUpdate(
  {
    _id:req.params.id,
    user:req.user.id,
    status:{$in:["pending","paid"]},
  },
    {status:"cancelled"},
    {new:true}
);
if(!order){
 return res.status(400).json({
        success: false,
        message: "Order not found or cannot be cancelled",
      });
}
for(const item of order.item){
 await restoreStock(item.product, item.variantId, item.quantity);
    }
   return res.status(200).json({ success: true, message: "Order cancelled", order });
  } catch (err) {
    next(err);
  }
}
module.exports = {cancelOrder, createOrder, updateOrderStatus, getMyOrders, getOrderById };
