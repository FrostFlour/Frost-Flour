const mongoose = require("mongoose");
const AppError = require("../utils/AppError");
const Product = require("../models/product.model");
const { ROLES, ORDER_STATUS } = require("../models/enums");
const orderRepository = require("../repositories/order.repository");

// US-29: Place an order from the cart
exports.createOrder = async (req, res, next) => {
  try {
    const { items } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError("Your cart is empty", 400);
    }

    const requestedLines = new Map();
    for (const line of items) {
      const productId = String(line?.productId || "");
      const quantity = Number(line?.quantity);

      if (!mongoose.Types.ObjectId.isValid(productId)) {
        throw new AppError("Invalid product in cart", 400);
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw new AppError(
          "Each quantity must be a whole number from 1 to 20",
          400
        );
      }

      const mergedQty = (requestedLines.get(productId) || 0) + quantity;
      if (mergedQty > 20) {
        throw new AppError("Quantity for one product cannot exceed 20", 400);
      }
      requestedLines.set(productId, mergedQty);
    }

    const productIds = Array.from(requestedLines.keys());
    const products = await Product.find({ _id: { $in: productIds } }).lean();
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    const orderItems = [];
    let total = 0;

    for (const [productId, quantity] of requestedLines.entries()) {
      const product = productMap.get(productId);
      if (!product) {
        throw new AppError(
          "A product in your cart no longer exists. Please remove it.",
          400
        );
      }
      if (!product.isAvailable) {
        throw new AppError(
          `"${product.name}" is no longer available. Please remove it from your cart.`,
          400
        );
      }

      const unitPrice = Number(product.price);
      total += unitPrice * quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        unitPrice,
        quantity,
      });
    }

    total = Math.round(total * 100) / 100;

    const { order, payment } = await orderRepository.createWithPayment({
      clientId: req.user._id,
      items: orderItems,
      total,
    });

    res.status(201).json({ order, payment });
  } catch (err) {
    next(err);
  }
};

// US-30: View my order history
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await orderRepository.findByClient(req.user._id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

// US-31: View an order's details
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await orderRepository.findByIdWithPayment(req.params.id);

    if (
      !order ||
      (req.user.role === ROLES.CLIENT &&
        String(order.client) !== String(req.user._id))
    ) {
      throw new AppError("Order not found", 404);
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
};

// US-32: Cancel my unpaid order
exports.cancelOrder = async (req, res, next) => {
  try {
    const existing = await orderRepository.findByIdWithPayment(req.params.id);

    if (!existing || String(existing.client) !== String(req.user._id)) {
      throw new AppError("Order not found", 404);
    }

    if (existing.status === ORDER_STATUS.CANCELLED) {
      throw new AppError("Order is already cancelled", 400);
    }

    if (existing.status !== ORDER_STATUS.PENDING) {
      throw new AppError("Paid orders cannot be cancelled", 400);
    }

    const cancelled = await orderRepository.cancelPendingOrder(existing._id);
    if (!cancelled) {
      // Status changed in the meantime (e.g., payment confirmed)
      throw new AppError("Paid orders cannot be cancelled", 409);
    }

    res.json({ message: "Order cancelled", order: cancelled });
  } catch (err) {
    next(err);
  }
};
