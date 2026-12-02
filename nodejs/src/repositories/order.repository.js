const mongoose = require("mongoose");
const Order = require("../models/order.model");
const Payment = require("../models/payment.model");
const { ORDER_STATUS, PAYMENT_STATUS } = require("../models/enums");

exports.createWithPayment = async ({ clientId, items, total }) => {
  const order = await Order.create({
    client: clientId,
    items,
    total,
  });

  try {
    const payment = await Payment.create({
      order: order._id,
      amount: total,
      status: PAYMENT_STATUS.PENDING,
    });
    return { order, payment };
  } catch (err) {
    await Order.findByIdAndDelete(order._id).catch(() => {});
    throw err;
  }
};

exports.findByClient = async (clientId) => {
  const orders = await Order.find({ client: clientId })
    .sort({ createdAt: -1 })
    .lean();

  const orderIds = orders.map((o) => o._id);
  const payments = await Payment.find({ order: { $in: orderIds } }).lean();
  const paymentMap = new Map(payments.map((p) => [String(p.order), p]));

  return orders.map((order) => ({
    ...order,
    paymentStatus:
      paymentMap.get(String(order._id))?.status || PAYMENT_STATUS.PENDING,
  }));
};

exports.findByIdWithPayment = async (orderId) => {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;

  const order = await Order.findById(orderId).lean();
  if (!order) return null;

  const payment = await Payment.findOne({ order: order._id }).lean();
  return {
    ...order,
    paymentStatus: payment?.status || PAYMENT_STATUS.PENDING,
  };
};

//  cancel a pendingg order and its payment )
exports.cancelPendingOrder = async (orderId) => {
  const order = await Order.findOneAndUpdate(
    { _id: orderId, status: ORDER_STATUS.PENDING },
    { status: ORDER_STATUS.CANCELLED },
    { new: true }
  ).lean();

  if (!order) return null;

  await Payment.findOneAndUpdate(
    { order: order._id, status: { $ne: PAYMENT_STATUS.PAID } },
    { status: PAYMENT_STATUS.CANCELLED }
  );

  return {
    ...order,
    paymentStatus: PAYMENT_STATUS.CANCELLED,
  };
};
