import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/dashboard").then(({ data }) => setStats(data));
  }, []);

  if (!stats) return <div className="container page">Loading...</div>;

  const cards = [
    { label: "Total orders", value: stats.totalOrders },
    { label: "Total products", value: stats.totalProducts },
    { label: "Revenue", value: `₹${stats.revenue.toLocaleString("en-IN")}` },
    { label: "New customers (7 days)", value: stats.newCustomers },
  ];

  return (
    <div className="container page">
      <h1>Admin dashboard</h1>
      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        <Link to="/admin/products" className="btn btn-primary">Manage products</Link>
        <Link to="/admin/orders" className="btn btn-outline">Manage orders</Link>
      </div>
      <div className="grid-products" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
        {cards.map((c) => (
          <div key={c.label} className="card" style={{ padding: 20 }}>
            <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "0.85rem" }}>{c.label}</p>
            <p style={{ fontSize: "1.6rem", fontWeight: 500, margin: 0, color: "var(--primary)" }}>{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
