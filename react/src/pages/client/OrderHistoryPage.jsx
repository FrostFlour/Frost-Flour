import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listMyOrders } from "../../api/order.api";
import StatusBadge from "../../components/StatusBadge";
import "./OrderHistoryPage.css";

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listMyOrders();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || "Failed to load your orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    listMyOrders()
      .then((data) => {
        if (active) setOrders(data.orders || []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load your orders");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="orders-page">
        <div className="orders-container">
          <div className="orders-loading">Loading your orders...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-page">
        <div className="orders-container">
          <div className="orders-error">
            <h2>Error</h2>
            <p>{error}</p>
            <button onClick={loadOrders} className="orders-button">
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-container">
        <div className="orders-header">
          <h1>My Orders</h1>
          <span className="orders-count">{orders.length} total</span>
        </div>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <p>You haven't placed any orders yet.</p>
            <Link to="/catalog" className="orders-button">
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <Link
                key={order._id}
                to={`/orders/${order._id}`}
                className="order-card"
              >
                <div className="order-card-top">
                  <div>
                    <span className="order-id">Order #{order._id.slice(-6).toUpperCase()}</span>
                    <p className="order-date">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="order-total">{Number(order.total).toFixed(2)} TND</div>
                </div>

                <div className="order-badges">
                  <StatusBadge status={order.status} />
                  {order.paymentStatus && order.paymentStatus !== order.status && (
                    <StatusBadge status={order.paymentStatus} />
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}