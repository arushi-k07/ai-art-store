import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page" style={{ maxWidth: 460 }}>
      <h1>Create an account</h1>
      <form onSubmit={handleSubmit} className="card" style={{ padding: 28 }}>
        {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
        <div className="field">
          <label>Full name</label>
          <input className="input" value={form.name} onChange={update("name")} required />
        </div>
        <div className="field">
          <label>Email</label>
          <input className="input" type="email" value={form.email} onChange={update("email")} required />
        </div>
        <div className="field">
          <label>Password</label>
          <input className="input" type="password" value={form.password} onChange={update("password")} required minLength={6} />
        </div>
        <div className="field">
          <label>Phone (optional)</label>
          <input className="input" value={form.phone} onChange={update("phone")} />
        </div>
        <div className="field">
          <label>Address (optional)</label>
          <input className="input" value={form.address} onChange={update("address")} />
        </div>
        <button className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p style={{ marginTop: 16 }}>Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}
