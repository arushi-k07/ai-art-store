export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", marginTop: 60, padding: "32px 0", background: "var(--surface)" }}>
      <div className="container" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16, color: "var(--text-muted)", fontSize: "0.9rem" }}>
        <p style={{ margin: 0 }}>© {new Date().getFullYear()} Kaarigar. Handmade Lipan &amp; Mandala art.</p>
        <p style={{ margin: 0 }}>Made with care, one piece at a time.</p>
      </div>
    </footer>
  );
}
