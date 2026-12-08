import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth, homeFor } from "./auth.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import Movements from "./pages/Movements.jsx";
import Sales from "./pages/Sales.jsx";
import Suppliers from "./pages/Suppliers.jsx";
import Users from "./pages/Users.jsx";

// Staff can only use Sales; everything else needs an Admin.
function Protected({ element, title, staffAllowed = false }) {
  const { user, loading } = useAuth();
  if (loading) return <p style={{ padding: 24 }}>Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "Staff" && !staffAllowed) return <Navigate to="/sales" replace />;
  return <Layout title={title}>{element}</Layout>;
}

export default function App() {
  const { user, loading } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Protected title="Dashboard" element={<Dashboard />} />} />
      <Route path="/products" element={<Protected title="Products" element={<Products />} />} />
      <Route path="/movements" element={<Protected title="Inventory Movements" element={<Movements />} />} />
      <Route path="/sales" element={<Protected title="Sales" staffAllowed element={<Sales />} />} />
      <Route path="/suppliers" element={<Protected title="Suppliers" element={<Suppliers />} />} />
      <Route path="/users" element={<Protected title="Users" element={<Users />} />} />
      <Route
        path="*"
        element={loading ? null : <Navigate to={user ? homeFor(user) : "/login"} replace />}
      />
    </Routes>
  );
}
