import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [message, setMessage] = useState("");
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => setProduct(data));
    api.get(`/ai/recommendations/${id}`).then(({ data }) => setRecommended(data)).catch(() => {});
  }, [id]);

  if (!product) return <div className="container page">Loading...</div>;

  const image = product.ProductImages?.[0]?.image_url;

  const handleAddToCart = async () => {
    if (!user) return navigate("/login");
    await addToCart(product.product_id);
    setMessage("Added to cart");
  };

  const handleWishlist = async () => {
    if (!user) return navigate("/login");
    await api.post("/wishlist", { product_id: product.product_id });
    setMessage("Saved to wishlist");
  };

  return (
    <div className="container page">
      <div style={{ display: "flex", gap: 48, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 380px", aspectRatio: "1/1", background: "var(--surface-sunken)", borderRadius: 14, overflow: "hidden" }}>
          {image ? (
            <img src={image} alt={product.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ display: "flex", height: "100%", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
              No image yet
            </div>
          )}
        </div>

        <div style={{ flex: "1 1 380px" }}>
          <p style={{ color: "var(--text-muted)", textTransform: "uppercase", fontSize: "0.85rem", letterSpacing: "0.03em" }}>
            {product.category}
          </p>
          <h1>{product.title}</h1>
          <p style={{ fontSize: "1.4rem", color: "var(--primary)", fontWeight: 500 }}>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </p>
          <p>{product.description}</p>
          <p style={{ color: "var(--text-muted)" }}>Size: {product.size || "—"}</p>
          <p style={{ color: "var(--text-muted)" }}>Materials: {product.materials || "—"}</p>
          <p style={{ color: "var(--text-muted)" }}>
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </p>

          {message && <p style={{ color: "var(--success)" }}>{message}</p>}

          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={handleAddToCart} disabled={product.stock === 0}>
              Add to cart
            </button>
            <button className="btn btn-outline" onClick={handleWishlist}>Save to wishlist</button>
          </div>
        </div>
      </div>

      {recommended.length > 0 && (
        <div style={{ marginTop: 64 }}>
          <h2>You might also like</h2>
          <div className="grid-products">
            {recommended.map((p) => <ProductCard key={p.product_id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
