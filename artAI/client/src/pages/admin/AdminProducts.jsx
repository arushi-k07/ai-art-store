import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = { title: "", description: "", price: "", category: "Mandala Art", stock: "", size: "", materials: "", imageUrls: "" };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const load = () => api.get("/products").then(({ data }) => setProducts(data));
  useEffect(() => { load(); }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Calls the AI description generator — needs OPENAI_API_KEY set on the backend
  const handleGenerateDescription = async () => {
    setGenerating(true);
    setError("");
    try {
      const { data } = await api.post("/ai/generate-description", {
        title: form.title, materials: form.materials, size: form.size, category: form.category,
      });
      setForm({ ...form, description: data.result });
    } catch (err) {
      setError(err.response?.data?.message || "Could not generate description. Check your OPENAI_API_KEY.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      imageUrls: form.imageUrls.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product");
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.product_id);
    setForm({
      title: product.title, description: product.description || "", price: product.price,
      category: product.category, stock: product.stock, size: product.size || "",
      materials: product.materials || "", imageUrls: (product.ProductImages || []).map((i) => i.image_url).join(", "),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    load();
  };

  return (
    <div className="container page">
      <h1>Manage products</h1>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 24, marginBottom: 32 }}>
        <h3>{editingId ? "Edit product" : "Add a new product"}</h3>
        {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div className="field">
            <label>Title</label>
            <input className="input" value={form.title} onChange={update("title")} required />
          </div>
          <div className="field">
            <label>Category</label>
            <select value={form.category} onChange={update("category")}>
              <option>Mandala Art</option>
              <option>Lipan Art</option>
            </select>
          </div>
          <div className="field">
            <label>Price (₹)</label>
            <input className="input" type="number" value={form.price} onChange={update("price")} required />
          </div>
          <div className="field">
            <label>Stock</label>
            <input className="input" type="number" value={form.stock} onChange={update("stock")} required />
          </div>
          <div className="field">
            <label>Size</label>
            <input className="input" value={form.size} onChange={update("size")} placeholder="e.g. 12x12 inch" />
          </div>
          <div className="field">
            <label>Materials</label>
            <input className="input" value={form.materials} onChange={update("materials")} placeholder="e.g. Canvas, acrylic" />
          </div>
        </div>

        <div className="field">
          <label>Image URLs (comma separated — upload to S3 first, then paste links here)</label>
          <input className="input" value={form.imageUrls} onChange={update("imageUrls")} placeholder="https://your-bucket.s3.amazonaws.com/photo1.jpg, ..." />
        </div>

        <div className="field">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ margin: 0 }}>Description</label>
            <button type="button" className="btn btn-accent" onClick={handleGenerateDescription} disabled={generating || !form.title}>
              {generating ? "Generating..." : "Generate with AI"}
            </button>
          </div>
          <textarea className="input" rows={6} value={form.description} onChange={update("description")} />
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn btn-primary">{editingId ? "Save changes" : "Add product"}</button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h3>All products</h3>
      {products.map((p) => (
        <div key={p.product_id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16, marginBottom: 10 }}>
          <div>
            <strong>{p.title}</strong>
            <p style={{ margin: 0, color: "var(--text-muted)" }}>₹{Number(p.price).toLocaleString("en-IN")} · {p.stock} in stock · {p.category}</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-outline" onClick={() => handleEdit(p)}>Edit</button>
            <button className="btn btn-danger" onClick={() => handleDelete(p.product_id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
