import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api.get("/products").then(({ data }) => setFeatured(data.slice(0, 4)));
  }, []);

  return (
    <div>
      {/* Hero: a CSS mandala motif stands in for a product photo shoot you don't
          have yet — concentric rings echo the concept of Mandala art itself. */}
      <section style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", overflow: "hidden" }}>
        <div className="container" style={{ display: "flex", alignItems: "center", gap: 48, padding: "72px 24px", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 380px" }}>
            <p style={{ color: "var(--accent)", fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", fontSize: "0.85rem" }}>
              Handmade, one piece at a time
            </p>
            <h1>Lipan &amp; Mandala art,<br />made by hand for your walls</h1>
            <p style={{ color: "var(--text-muted)", maxWidth: 440 }}>
              Every piece is hand-painted or hand-embedded with mirrors, in the traditional
              Kutch style. Browse the collection and bring a little bit of that craft home.
            </p>
            <Link to="/products" className="btn btn-primary">Browse the collection</Link>
          </div>
          <div style={{ flex: "0 0 260px", display: "flex", justifyContent: "center" }}>
            <div
              aria-hidden="true"
              style={{
                width: 240,
                height: 240,
                borderRadius: "50%",
                background: `repeating-radial-gradient(circle, var(--primary) 0 4px, transparent 4px 26px)`,
                position: "relative",
              }}
            >
              <div style={{
                position: "absolute", inset: 0, margin: "auto", width: 70, height: 70,
                borderRadius: "50%", background: "var(--accent)",
              }} />
            </div>
          </div>
        </div>
      </section>

      <section className="container page">
        <h2>Featured pieces</h2>
        {featured.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>Loading, or no products added yet — add some from the admin panel.</p>
        ) : (
          <div className="grid-products">
            {featured.map((p) => <ProductCard key={p.product_id} product={p} />)}
          </div>
        )}
      </section>

      <section style={{ background: "var(--surface-sunken)", padding: "48px 0" }}>
        <div className="container" style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 200px" }}>
            <h3>Lipan Art</h3>
            <p style={{ color: "var(--text-muted)" }}>Clay and mirror relief work, rooted in Kutch's mud-wall tradition.</p>
          </div>
          <div style={{ flex: "1 1 200px" }}>
            <h3>Mandala Art</h3>
            <p style={{ color: "var(--text-muted)" }}>Hand-painted concentric patterns, made for meditation and decor alike.</p>
          </div>
          <div style={{ flex: "1 1 200px" }}>
            <h3>Made to order</h3>
            <p style={{ color: "var(--text-muted)" }}>Custom sizes and colors available — reach out on the Contact page.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
