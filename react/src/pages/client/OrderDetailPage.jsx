import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { cancelOrder, getOrderById } from "../../api/order.api";
import { payOrder } from "../../api/payment.api";
import StatusBadge from "../../components/StatusBadge";
import ConfirmDialog from "../../components/ConfirmDialog";
import "./OrderDetailPage.css";

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let active = true;

    getOrderById(id)
      .then((data) => {
        if (active) {
          setOrder(data.order);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Order not found");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleConfirmCancel = async () => {
    setCancelling(true);
    setActionError(null);
    try {
      const data = await cancelOrder(order._id);
      setOrder(data.order);
      setConfirmOpen(false);
    } catch (err) {
      setActionError(err.message || "Could not cancel order");
      setConfirmOpen(false);
    } finally {
      setCancelling(false);
    }
  };

  const handlePay = async () => {
    setActionError(null);
    setPaying(true);
    try {
      const data = await payOrder(order._id);
      window.location.href = data.url;
    } catch (err) {
      setActionError(err.message || "Could not start the payment");
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="order-detail-page">
        <div className="order-detail-container">
          <div className="order-detail-loading">Loading order details...</div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-detail-page">
        <div className="order-detail-container">
          <div className="order-detail-error">
            <h2>Order not found</h2>
            <p>{error || "This order does not exist."}</p>
            <Link to="/orders" className="back-orders-link">
              Back to My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-detail-page">
      <div className="order-detail-container">
        <Link to="/orders" className="back-link">
          ← Back to My Orders
        </Link>

        <div className="order-detail-header">
          <div>
            <h1>Order #{order._id.slice(-6).toUpperCase()}</h1>
            <p className="order-detail-date">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="order-detail-badges">
            <StatusBadge status={order.status} />
            {order.paymentStatus && order.paymentStatus !== order.status && (
              <StatusBadge status={order.paymentStatus} />
            )}
          </div>
        </div>

        {actionError && <div className="order-action-error">{actionError}</div>}

        <div className="order-detail-card">
          <table className="order-items-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="item-name">{item.name}</td>
                  <td>{Number(item.unitPrice).toFixed(2)} TND</td>
                  <td>{item.quantity}</td>
                  <td className="item-subtotal">
                    {(Number(item.unitPrice) * item.quantity).toFixed(2)} TND
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="order-detail-total">
            <span>Total</span>
            <span>{Number(order.total).toFixed(2)} TND</span>
          </div>

          {order.status === "PENDING" && (
            <div className="order-detail-actions">
              <button
                type="button"
                className="order-action-btn order-action-secondary"
                onClick={() => setConfirmOpen(true)}
                disabled={paying || cancelling}
              >
                Cancel Order
              </button>
              <button
                type="button"
                className="order-action-btn order-action-primary"
                onClick={handlePay}
                disabled={paying}
              >
                {paying ? "Redirecting..." : "Pay Order"}
              </button>
            </div>
          )}
        </div>

        <ConfirmDialog
          open={confirmOpen}
          title="Cancel this order?"
          message="Are you sure you want to cancel this unpaid order? This cannot be undone."
          confirmLabel="Yes, Cancel Order"
          cancelLabel="Keep Order"
          loading={cancelling}
          onConfirm={handleConfirmCancel}
          onCancel={() => setConfirmOpen(false)}
        />
      </div>
    </div>
  );
}
