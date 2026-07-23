import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function Checkout() {
  const { items, total, refreshCart } = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState(user?.address || "");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/orders", { shipping_address: address, payment_method: paymentMethod });
      await refreshCart();
      navigate(`/order-confirmation/${data.order.order_id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not place order");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return <div className="container page"><p>Your cart is empty — nothing to check out.</p></div>;
  }

  return (
    <div className="container page" style={{ maxWidth: 520 }}>
      <h1>Checkout</h1>
      <form onSubmit={handleSubmit} className="card" style={{ padding: 28 }}>
        {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
        <div className="field">
          <label>Shipping address</label>
          <textarea className="input" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} required />
        </div>
        <div className="field">
          <label>Payment method</label>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option>Cash on Delivery</option>
            <option>UPI</option>
            <option>Card</option>
          </select>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", margin: "16px 0", fontSize: "1.1rem" }}>
          <span>Total</span>
          <strong>₹{total.toLocaleString("en-IN")}</strong>
        </div>
        <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
          {loading ? "Placing order..." : "Place order"}
        </button>
      </form>
    </div>
  );
}
