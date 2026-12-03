// US-36 / US-37: an Agent sees one order and moves it to its next status.
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getOrderById, updateOrderStatus } from "../../api/order.api";
import StatusBadge from "../../components/StatusBadge";

const NEXT_STATUS = {
  PAID: "Move to in preparation",
  IN_PREPARATION: "Mark as completed",
};

const STATUS_NOTES = {
  PENDING: "This order is not paid yet. It can be prepared once the payment is confirmed.",
  COMPLETED: "This order is completed.",
  CANCELLED: "This order is cancelled.",
};

const formatDate = (value) => (value ? new Date(value).toLocaleString() : "-");
const money = (value) => Number(value || 0).toFixed(2);

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getOrderById(id)
      .then((data) => {
        if (active) setOrder(data.order);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const retry = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const handleNextStatus = async () => {
    setError("");
    setSuccess("");
    setUpdating(true);

    try {
      const data = await updateOrderStatus(order._id);
      setOrder((current) => ({ ...current, status: data.status }));
      setSuccess("Order status updated.");
    } catch (err) {
      setError(err.message);

      try {
        const data = await getOrderById(order._id);
        setOrder(data.order);
      } catch {
        // Keep the current order if the refresh fails.
      }
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <section className="agent-page">
        <p>Loading...</p>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="agent-page">
        <h1>Order details</h1>
        <p className="agent-subtitle">
          Bakery workspace · <Link to="/agent/orders">All orders</Link>
        </p>
        <div className="agent-card">
          <p className="agent-msg error">{error || "Order not found"}</p>
          <button type="button" className="agent-retry" onClick={retry}>
            Retry
          </button>
        </div>
      </section>
    );
  }

  const client = order.client;
  const nextStatus = NEXT_STATUS[order.status];

  return (
    <section className="agent-page">
      <div className="agent-page-head">
        <div>
          <h1>Order #{order._id.slice(-6).toUpperCase()}</h1>
          <p className="agent-subtitle">
            Bakery workspace · <Link to="/agent/orders">All orders</Link>
          </p>
        </div>
        <div className="agent-actions">
          <StatusBadge status={order.status} />
          {order.paymentStatus && order.paymentStatus !== order.status && (
            <StatusBadge status={order.paymentStatus} />
          )}
        </div>
      </div>

      {error && (
        <p className="agent-msg error">
          {error}{" "}
          <button type="button" className="agent-retry" onClick={retry}>
            Refresh
          </button>
        </p>
      )}
      {success && <p className="agent-msg success">{success}</p>}

      <div className="agent-columns">
        <div className="agent-card">
          <h2>Items</h2>
          <div className="agent-table-wrap">
            <table className="agent-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Unit price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={`${item.product}-${index}`}>
                    <td>{item.name}</td>
                    <td>{money(item.unitPrice)} TND</td>
                    <td>{item.quantity}</td>
                    <td>{money(item.unitPrice * item.quantity)} TND</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="agent-product-summary">
            Total: {money(order.total)} TND
          </p>
          <p className="agent-hint">Placed on {formatDate(order.createdAt)}</p>
        </div>

        <aside className="agent-info">
          <h3>Client</h3>
          <p>
            {client
              ? `${client.firstName || ""} ${client.lastName || ""}`.trim() ||
                "Unknown client"
              : "Unknown client"}
          </p>
          <p>{client?.email || "-"}</p>
          <p>{client?.phone || "-"}</p>

          <h3>Status</h3>
          <p>
            Order: <StatusBadge status={order.status} />
          </p>
          <p>
            Payment: <StatusBadge status={order.paymentStatus} />
          </p>

          {nextStatus ? (
            <button
              type="button"
              className="agent-btn"
              onClick={handleNextStatus}
              disabled={updating}
            >
              {updating ? "Updating..." : nextStatus}
            </button>
          ) : (
            <p className="agent-hint">{STATUS_NOTES[order.status]}</p>
          )}
        </aside>
      </div>
    </section>
  );
}
