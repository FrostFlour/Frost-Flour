const router = require("express").Router();
const {
  getMe,
  updateMe,
  updateClient,
  changePassword,
  createAgent,
  getClients,
} = require("../controllers/user.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const { ROLES } = require("../models/enums");

router.get("/me", protect, getMe);
router.put("/me", protect, updateMe);
router.put("/me/password", protect, changePassword);
router.put("/clients/me", protect, restrictTo(ROLES.CLIENT), updateClient);
router.get("/clients", protect, restrictTo("Agent"), getClients);

router.post("/agents", protect, restrictTo(ROLES.AGENT), createAgent);

module.exports = router;
