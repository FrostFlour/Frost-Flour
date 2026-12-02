import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getOrderById } from "../../api/order.api";
import StatusBadge from "../../components/StatusBadge";
import "./OrderDetailPage.css";

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>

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
              <Link to={`/payment/return?orderId=${order._id}`} className="pay-button">
                Pay Order
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}