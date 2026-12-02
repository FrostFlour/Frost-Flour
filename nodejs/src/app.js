
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("node:path");
const { isDatabaseConnected } = require("./config/db");
const authRoute = require("./routes/authRoute");
const userRoutes = require("./routes/user.routes");
const categoryRoutes = require("./routes/category.routes"); 
const productRoutes = require("./routes/product.routes");
const cartRoutes = require("./routes/cart.routes");
const orderRoutes = require("./routes/order.routes");
const paymentRoutes = require("./routes/payment.routes");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,https://frostflour.github.io")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));
app.use(express.json());

app.use(cookieParser(process.env.COOKIE_SECRET || "development-cookie-secret"));

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    database: isDatabaseConnected() ? "connected" : "disconnected",
  });
});
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoute);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes); 
app.use("/api/products", productRoutes); 
app.use("/api/cart", cartRoutes);
app.use("/api/payments", paymentRoutes);


app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

app.use(errorHandler);

module.exports = app;
module.exports.allowedOrigins = allowedOrigins;
