// US-34 / US-35: an Agent sees every order and can filter them by status.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listAllOrders } from "../../api/order.api";
import StatusBadge from "../../components/StatusBadge";

const FILTERS = [
  { value: "", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "IN_PREPARATION", label: "In preparation" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const formatDate = (value) => (value ? new Date(value).toLocaleString() : "-");

const clientName = (client) => {
  if (!client) return "-";
  const name = `${client.firstName || ""} ${client.lastName || ""}`.trim();
  return name || client.email || "-";
};

const orderNumber = (id) => id.slice(-6).toUpperCase();

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    listAllOrders(status)
      .then((data) => {
        if (active) setOrders(data.orders || []);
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
  }, [status, reloadKey]);

  const handleStatusChange = (event) => {
    setLoading(true);
    setError("");
    setStatus(event.target.value);
  };

  const retry = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  return (
    <section className="agent-page">
      <div className="agent-page-head">
        <div>
          <h1>Orders</h1>
          <p className="agent-subtitle">Bakery workspace · Orders</p>
        </div>
      </div>

      {error && (
        <p className="agent-msg error">
          {error}{" "}
          <button type="button" className="agent-retry" onClick={retry}>
            Retry
          </button>
        </p>
      )}

      <div className="agent-toolbar">
        <select
          className="agent-search"
          value={status}
          onChange={handleStatusChange}
          aria-label="Filter orders by status"
        >
          {FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="agent-muted">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      {loading && <p>Loading...</p>}

      {!loading && !error && orders.length === 0 && (
        <p className="agent-empty">
          {status ? "No order has this status." : "No orders yet."}
        </p>
      )}

      {!loading && orders.length > 0 && (
        <div className="agent-table-wrap">
          <table className="agent-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Client</th>
                <th>Total</th>
                <th>Order status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>#{orderNumber(order._id)}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{clientName(order.client)}</td>
                  <td>{Number(order.total).toFixed(2)} TND</td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                  <td>
                    <StatusBadge status={order.paymentStatus} />
                  </td>
                  <td>
                    <div className="agent-actions">
                      <Link to={`/agent/orders/${order._id}`}>View</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
