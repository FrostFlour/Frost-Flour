const mongoose = require("mongoose");
const Order = require("../models/order.model");
const Payment = require("../models/payment.model");
const { ORDER_STATUS, PAYMENT_STATUS } = require("../models/enums");

const CLIENT_FIELDS = "firstName lastName email phone";

async function withPaymentStatus(orders) {
  const orderIds = orders.map((order) => order._id);
  const payments = await Payment.find({ order: { $in: orderIds } }).lean();
  const paymentMap = new Map(
    payments.map((payment) => [String(payment.order), payment.status])
  );

  return orders.map((order) => ({
    ...order,
    paymentStatus:
      paymentMap.get(String(order._id)) || PAYMENT_STATUS.PENDING,
  }));
}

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

  return withPaymentStatus(orders);
};

exports.findAll = async (filter = {}) => {
  const orders = await Order.find(filter)
    .populate("client", CLIENT_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

  return withPaymentStatus(orders);
};

exports.findById = (id) => Order.findById(id);

exports.findByIdWithClient = (id) =>
  Order.findById(id).populate("client", CLIENT_FIELDS);

exports.findByIdWithPayment = async (orderId) => {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;

  const order = await Order.findById(orderId).lean();
  if (!order) return null;

  const [withPayment] = await withPaymentStatus([order]);
  return withPayment;
};

exports.findByIdForAgent = async (orderId) => {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;

  const order = await Order.findById(orderId)
    .populate("client", CLIENT_FIELDS)
    .lean();
  if (!order) return null;

  const [withPayment] = await withPaymentStatus([order]);
  return withPayment;
};

exports.changeStatus = (id, from, to) =>
  Order.findOneAndUpdate({ _id: id, status: from }, { status: to }, { new: true });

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
