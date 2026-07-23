import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wrap any page in this to require login first, e.g.:
// <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
