import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const image = product.ProductImages?.[0]?.image_url;

  return (
    <Link to={`/products/${product.product_id}`} className="card" style={{ display: "block", overflow: "hidden", textDecoration: "none" }}>
      <div style={{ aspectRatio: "1 / 1", background: "var(--surface-sunken)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {image ? (
          <img src={image} alt={product.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No image yet</span>
        )}
      </div>
      <div style={{ padding: 16 }}>
        <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.03em" }}>
          {product.category}
        </p>
        <h3 style={{ margin: "4px 0", fontSize: "1.05rem" }}>{product.title}</h3>
        <p style={{ margin: 0, fontWeight: 500, color: "var(--primary)" }}>₹{Number(product.price).toLocaleString("en-IN")}</p>
        {product.stock === 0 && <span className="badge badge-cancelled" style={{ marginTop: 6, display: "inline-block" }}>Out of stock</span>}
      </div>
    </Link>
  );
}
