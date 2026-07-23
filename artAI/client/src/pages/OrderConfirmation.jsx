import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data));
  }, [id]);

  if (!order) return <div className="container page">Loading...</div>;

  return (
    <div className="container page" style={{ maxWidth: 560 }}>
      <h1>Thank you, your order is confirmed!</h1>
      <p style={{ color: "var(--text-muted)" }}>Order #{order.order_id} · Status: {order.status}</p>
      <div className="card" style={{ padding: 24, marginTop: 16 }}>
        {order.OrderItems.map((item) => (
          <div key={item.order_item_id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span>{item.Product.title} × {item.quantity}</span>
            <span>₹{Number(item.price_at_purchase * item.quantity).toLocaleString("en-IN")}</span>
          </div>
        ))}
        <hr style={{ border: "none", borderTop: "1px solid var(--border)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 500 }}>
          <span>Total</span>
          <span>₹{Number(order.total_price).toLocaleString("en-IN")}</span>
        </div>
      </div>
      <Link to="/products" className="btn btn-primary" style={{ marginTop: 20 }}>Continue shopping</Link>
    </div>
  );
}
