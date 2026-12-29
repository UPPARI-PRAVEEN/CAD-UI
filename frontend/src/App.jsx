import { Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import CreateDesign from "./pages/CreateDesign.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/create" element={<CreateDesign />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
