const router = require("express").Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  listAll,
  updateStatus,
} = require("../controllers/order.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const { ROLES } = require("../models/enums");

router.post("/", protect, restrictTo(ROLES.CLIENT), createOrder); // US-29
router.get("/mine", protect, restrictTo(ROLES.CLIENT), getMyOrders); // US-30
router.get("/", protect, restrictTo(ROLES.AGENT), listAll); // US-34 / US-35
router.get("/:id", protect, getOrderById); // US-31 / US-36
router.patch("/:id/status", protect, restrictTo(ROLES.AGENT), updateStatus); // US-37

module.exports = router;
