import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import VoicePage from "./pages/VoicePage";
import LoginPage from "./pages/LoginPage";
import { useAuthStore } from "./store/authStore";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  if (loading) return <div className="min-h-screen bg-[#080b14] text-cyan-400 grid place-items-center">Loading NOVA...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const loadUser = useAuthStore((s) => s.loadUser);
  const loading = useAuthStore((s) => s.loading);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  if (loading) return <div className="min-h-screen bg-[#080b14] text-cyan-400 grid place-items-center">Loading NOVA...</div>;

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<ProtectedRoute><VoicePage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>;
}
