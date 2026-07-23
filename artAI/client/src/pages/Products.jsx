import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import ProductCard from "../components/ProductCard";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();

  const search = params.get("search") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") || "";

  useEffect(() => {
    setLoading(true);
    api.get("/products", { params: { search, category, sort } })
      .then(({ data }) => setProducts(data))
      .finally(() => setLoading(false));
  }, [search, category, sort]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  return (
    <div className="container page">
      <h1>Shop the collection</h1>

      <div style={{ display: "flex", gap: 16, marginBottom: 32, flexWrap: "wrap" }}>
        <input
          className="input"
          style={{ maxWidth: 260 }}
          placeholder="Search by name..."
          defaultValue={search}
          onChange={(e) => updateParam("search", e.target.value)}
        />
        <select value={category} onChange={(e) => updateParam("category", e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">All categories</option>
          <option value="Lipan Art">Lipan Art</option>
          <option value="Mandala Art">Mandala Art</option>
        </select>
        <select value={sort} onChange={(e) => updateParam("sort", e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">Newest first</option>
          <option value="price_low">Price: low to high</option>
          <option value="price_high">Price: high to low</option>
        </select>
      </div>

      {loading ? (
        <p style={{ color: "var(--text-muted)" }}>Loading...</p>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <p>No products match yet. Try clearing filters, or add some from the admin panel.</p>
        </div>
      ) : (
        <div className="grid-products">
          {products.map((p) => <ProductCard key={p.product_id} product={p} />)}
        </div>
      )}
    </div>
  );
}
