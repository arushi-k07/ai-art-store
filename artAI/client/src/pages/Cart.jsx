import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const { items, total, updateQuantity, removeFromCart, loading } = useCart();
  const navigate = useNavigate();

  if (loading) return <div className="container page">Loading...</div>;

  if (items.length === 0) {
    return (
      <div className="container page">
        <h1>Your cart</h1>
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/products" className="btn btn-primary">Browse products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <h1>Your cart</h1>
      <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 460px" }}>
          {items.map((item) => (
            <div key={item.cart_item_id} className="card" style={{ display: "flex", gap: 16, padding: 16, marginBottom: 12, alignItems: "center" }}>
              <div style={{ width: 72, height: 72, borderRadius: 8, background: "var(--surface-sunken)", overflow: "hidden", flexShrink: 0 }}>
                {item.Product.ProductImages?.[0] && (
                  <img src={item.Product.ProductImages[0].image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 500 }}>{item.Product.title}</p>
                <p style={{ margin: 0, color: "var(--text-muted)" }}>₹{Number(item.Product.price).toLocaleString("en-IN")}</p>
              </div>
              <input
                type="number"
                min={1}
                max={item.Product.stock}
                value={item.quantity}
                onChange={(e) => updateQuantity(item.cart_item_id, Number(e.target.value))}
                style={{ width: 60 }}
                className="input"
              />
              <button className="btn btn-danger" onClick={() => removeFromCart(item.cart_item_id)}>Remove</button>
            </div>
          ))}
        </div>

        <div className="card" style={{ flex: "0 1 300px", padding: 24, height: "fit-content" }}>
          <h3>Order summary</h3>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <span>Total</span>
            <strong>₹{total.toLocaleString("en-IN")}</strong>
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }} onClick={() => navigate("/checkout")}>
            Proceed to checkout
          </button>
        </div>
      </div>
    </div>
  );
}
