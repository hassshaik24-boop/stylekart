const express = require("express");
const router = express.Router();
const { createOrder ,updateOrderStatus} = require("../controllers/OrderController");
const authMiddleware = require("../middlewares/authMiddleware");
const authorize=require("../middlewares/authorize");
router.post("/", authMiddleware, createOrder);
router.patch(":/id/status",authMiddleware, authorize("admin"), updateOrderStatus);

module.exports = router;