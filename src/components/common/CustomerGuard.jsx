import { Navigate } from "react-router-dom";
import { useCustomerAuth } from "../../contexts/AuthContext";

export default function CustomerGuard({ children }) {
  const { customer, loading } = useCustomerAuth();

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Memuat session...
      </div>
    );
  }

  return customer ? children : <Navigate to="/pesan" replace />;
}