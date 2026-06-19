import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Ordering from "@/pages/Ordering";
import Orders from "@/pages/Orders";
import KDS from "@/pages/KDS";
import Members from "@/pages/Members";
import Supply from "@/pages/Supply";
import Trace from "@/pages/Trace";
import Finance from "@/pages/Finance";
import Settings from "@/pages/Settings";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/ordering" element={<Ordering />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/kds" element={<KDS />} />
          <Route path="/members" element={<Members />} />
          <Route path="/supply" element={<Supply />} />
          <Route path="/trace" element={<Trace />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
