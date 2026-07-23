import { useEffect, useState } from "react";
import api from "../../services/api";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const load = () => api.get("/orders/admin/all").then(({ data }) => setOrders(data));
  useEffect(() => { load(); }, []);

  const updateStatus = async (orderId, status) => {
    await api.put(`/orders/${orderId}/status`, { status });
    load();
  };

  return (
    <div className="container page">
      <h1>Manage orders</h1>
      {orders.length === 0 ? (
        <p style={{ color: "var(--text-muted)" }}>No orders yet.</p>
      ) : (
        orders.map((order) => (
          <div key={order.order_id} className="card" style={{ padding: 20, marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <strong>Order #{order.order_id}</strong>
                <p style={{ margin: 0, color: "var(--text-muted)" }}>
                  {new Date(order.created_at).toLocaleString()} · ₹{Number(order.total_price).toLocaleString("en-IN")}
                </p>
              </div>
              <select value={order.status} onChange={(e) => updateStatus(order.order_id, e.target.value)} style={{ maxWidth: 180 }}>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <ul style={{ margin: "10px 0 0", paddingLeft: 20, color: "var(--text-muted)" }}>
              {order.OrderItems.map((item) => (
                <li key={item.order_item_id}>{item.Product.title} × {item.quantity}</li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
