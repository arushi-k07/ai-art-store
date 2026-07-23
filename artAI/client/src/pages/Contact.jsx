import { useState } from "react";
import api from "../services/api";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/contact", form);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not send message");
    }
  };

  return (
    <div className="container page" style={{ maxWidth: 480 }}>
      <h1>Get in touch</h1>
      <p style={{ color: "var(--text-muted)" }}>Questions about customization, sizing, or bulk orders? Send a message.</p>
      {sent ? (
        <p style={{ color: "var(--success)" }}>Thanks! Your message has been sent — we'll get back to you soon.</p>
      ) : (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 28 }}>
          {error && <p style={{ color: "var(--danger)" }}>{error}</p>}
          <div className="field">
            <label>Name</label>
            <input className="input" value={form.name} onChange={update("name")} required />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" value={form.email} onChange={update("email")} required />
          </div>
          <div className="field">
            <label>Message</label>
            <textarea className="input" rows={4} value={form.message} onChange={update("message")} required />
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }}>Send message</button>
        </form>
      )}
    </div>
  );
}
