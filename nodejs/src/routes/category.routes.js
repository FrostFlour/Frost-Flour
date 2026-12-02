// Routes for /api/categories (mounted in server.js and app.js)
const router = require("express").Router();
const { create, list, getOne, update, remove } = require("../controllers/category.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const { ROLES } = require("../models/enums");

router.get("/", list);

router.get("/:id", getOne);


router.post("/", protect, restrictTo(ROLES.AGENT), create);


router.patch("/:id", protect, restrictTo(ROLES.AGENT), update);

router.delete("/:id", protect, restrictTo(ROLES.AGENT), remove);

module.exports = router;
