const router = require("express").Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  listAll,
  updateStatus,
  cancelOrder,
} = require("../controllers/order.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const { ROLES } = require("../models/enums");

router.post("/", protect, restrictTo(ROLES.CLIENT), createOrder);
router.get("/mine", protect, restrictTo(ROLES.CLIENT), getMyOrders); 
router.get("/", protect, restrictTo(ROLES.AGENT), listAll);
router.get("/:id", protect, getOrderById); 
router.patch("/:id/status", protect, restrictTo(ROLES.AGENT), updateStatus);
router.patch("/:id/cancel", protect, restrictTo("Client"), cancelOrder);

module.exports = router;
