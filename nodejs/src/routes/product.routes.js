
const router = require("express").Router();
const {
  create,
  listAvailable,
  listAll,
  getProduct,
  update,
  archive,
  restore,
} = require("../controllers/product.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const { ROLES } = require("../models/enums");

router.get("/", listAvailable);

router.get("/all", protect, restrictTo(ROLES.AGENT), listAll);
router.get("/:id", getProduct);

router.post("/", protect, restrictTo(ROLES.AGENT), upload.single("image"), create);

router.patch("/:id/archive", protect, restrictTo(ROLES.AGENT), archive);

router.patch("/:id/restore", protect, restrictTo(ROLES.AGENT), restore);

router.patch("/:id", protect, restrictTo(ROLES.AGENT), upload.single("image"), update);

module.exports = router;
