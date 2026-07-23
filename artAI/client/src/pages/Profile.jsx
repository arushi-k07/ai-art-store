import { useEffect, useState } from "react";
import api from "../services/api";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get("/profile").then(({ data }) => setProfile(data));
    api.get("/orders").then(({ data }) => setOrders(data));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.put("/profile", profile);
    setSaved(true);
  };

  if (!profile) return <div className="container page">Loading...</div>;

  return (
    <div className="container page">
      <h1>Your profile</h1>
      <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
        <form onSubmit={handleSave} className="card" style={{ padding: 24, flex: "1 1 340px" }}>
          <h3>Account details</h3>
          {saved && <p style={{ color: "var(--success)" }}>Saved</p>}
          <div className="field">
            <label>Name</label>
            <input className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" value={profile.email} disabled />
          </div>
          <div className="field">
            <label>Phone</label>
            <input className="input" value={profile.phone || ""} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
          </div>
          <div className="field">
            <label>Address</label>
            <textarea className="input" rows={2} value={profile.address || ""} onChange={(e) => setProfile({ ...profile, address: e.target.value })} />
          </div>
          <button className="btn btn-primary">Save changes</button>
        </form>

        <div style={{ flex: "1 1 340px" }}>
          <h3>Order history</h3>
          {orders.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>No orders yet.</p>
          ) : (
            orders.map((order) => (
              <div key={order.order_id} className="card" style={{ padding: 16, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>Order #{order.order_id}</strong>
                  <span className={`badge badge-${order.status}`}>{order.status}</span>
                </div>
                <p style={{ color: "var(--text-muted)", margin: "4px 0" }}>
                  {new Date(order.created_at).toLocaleDateString()} · ₹{Number(order.total_price).toLocaleString("en-IN")}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
