import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <header style={{ borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>
        <Link to="/" style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", color: "var(--primary)" }}>
          Kaarigar
        </Link>
        <nav style={{ display: "flex", alignItems: "center", gap: 20, fontSize: "0.95rem" }}>
          <Link to="/products">Shop</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart" style={{ position: "relative" }}>
            Cart{cartCount > 0 && <span style={{ marginLeft: 4, color: "var(--accent)" }}>({cartCount})</span>}
          </Link>
          {user?.role === "admin" && <Link to="/admin">Admin</Link>}
          {user ? (
            <>
              <Link to="/profile">{user.name.split(" ")[0]}</Link>
              <button className="btn btn-outline" onClick={() => { logout(); navigate("/"); }}>
                Log out
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">Log in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
