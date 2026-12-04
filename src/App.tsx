import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { inventoryService } from "@/services/api";
import { Layout } from "@/components/layout/Layout";
import Dashboard from "@/pages/Dashboard";
import Products from "@/pages/Products";
import Categories from "@/pages/Categories";
import Suppliers from "@/pages/Suppliers";
import Customers from "@/pages/Customers";
import Purchases from "@/pages/Purchases";
import Sales from "@/pages/Sales";
import LowStock from "@/pages/LowStock";
import Login from "@/pages/Login";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  if (!inventoryService.isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}

const InventoryRoutes = () => (
  <Routes>
    <Route path="dashboard" element={<Dashboard />} />
    <Route path="products" element={<Products />} />
    <Route path="categories" element={<Categories />} />
    <Route path="suppliers" element={<Suppliers />} />
    <Route path="customers" element={<Customers />} />
    <Route path="purchases" element={<Purchases />} />
    <Route path="sales" element={<Sales />} />
    <Route path="low-stock" element={<LowStock />} />
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

export default function App() {
  const authed = inventoryService.isAuthenticated();
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        {authed ? (
          <Layout>
            <ProtectedRoute>
              <InventoryRoutes />
            </ProtectedRoute>
          </Layout>
        ) : (
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </div>
    </BrowserRouter>
  );
}
