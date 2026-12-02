const router = require("express").Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
} = require("../controllers/order.controller");
const { protect, restrictTo } = require("../middlewares/auth");

router.post("/", protect, restrictTo("Client"), createOrder);
router.get("/mine", protect, restrictTo("Client"), getMyOrders);
router.get("/:id", protect, getOrderById);
router.patch("/:id/cancel", protect, restrictTo("Client"), cancelOrder);

module.exports = router;
