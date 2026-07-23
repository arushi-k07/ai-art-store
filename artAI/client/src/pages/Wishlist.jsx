import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const load = () => api.get("/wishlist").then(({ data }) => setItems(data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const remove = async (wishlistId) => {
    await api.delete(`/wishlist/${wishlistId}`);
    load();
  };

  if (loading) return <div className="container page">Loading...</div>;

  if (items.length === 0) {
    return (
      <div className="container page">
        <h1>Your wishlist</h1>
        <div className="empty-state">
          <p>Nothing saved yet.</p>
          <Link to="/products" className="btn btn-primary">Browse products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <h1>Your wishlist</h1>
      <div className="grid-products">
        {items.map((item) => (
          <div key={item.wishlist_id} className="card" style={{ padding: 16 }}>
            <Link to={`/products/${item.Product.product_id}`}>
              <div style={{ aspectRatio: "1/1", background: "var(--surface-sunken)", borderRadius: 8, overflow: "hidden", marginBottom: 8 }}>
                {item.Product.ProductImages?.[0] && (
                  <img src={item.Product.ProductImages[0].image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                )}
              </div>
              <p style={{ margin: 0, fontWeight: 500 }}>{item.Product.title}</p>
              <p style={{ margin: 0, color: "var(--primary)" }}>₹{Number(item.Product.price).toLocaleString("en-IN")}</p>
            </Link>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => addToCart(item.Product.product_id)}>Move to cart</button>
              <button className="btn btn-outline" onClick={() => remove(item.wishlist_id)}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
