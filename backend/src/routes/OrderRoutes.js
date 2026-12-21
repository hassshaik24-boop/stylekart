const express = require("express");
const router = express.Router();
const { cancelOrder,createOrder ,updateOrderStatus,getMyOrders,getOrderById} = require("../controllers/OrderController");
const authMiddleware = require("../middlewares/authMiddleware");
const authorize=require("../middlewares/authorize");
router.post("/", authMiddleware, createOrder);
router.patch(":/id/status",authMiddleware, authorize("admin"), updateOrderStatus);
router.get("/", authMiddleware, getMyOrders);
router.get("/:id", authMiddleware, getOrderById);
router.patch("/:id/cancel",authMiddleware,cancelOrder)
module.exports = router;