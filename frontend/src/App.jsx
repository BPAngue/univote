import { useEffect } from "react";
import LoginPage from "./pages/LoginPage/LoginPage";
import VoterDashboard from "./pages/VoterDashboard/VoterDashboard";
import CandidateDashboard from "./pages/CandidateDashboard/CandidateDashboard";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import AuditorDashboard from "./pages/AuditorDashboard/AuditorDashboard";
import { AUTH_LOGOUT_EVENT } from "./api";
import './App.css'

import {
  BrowserRouter as Router,
  Route,
  Routes,
  useNavigate,
  useLocation,
} from "react-router-dom";

function AuthLogoutListener() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handler = () => {
      if (location.pathname.startsWith("/login")) return;
      navigate("/login", { replace: true });
    };
    window.addEventListener(AUTH_LOGOUT_EVENT, handler);
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, handler);
  }, [navigate, location.pathname]);

  return null;
}

function App() {
  return (
    <>
      <Router>
        <AuthLogoutListener />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Voter Routes */}
          <Route path="/voter-dashboard" element={<VoterDashboard />} />

          {/* Candidate Routes */}
          <Route path="/candidate-dashboard" element={<CandidateDashboard />} />

          {/* Admin Routes */}
          <Route path="/admin-dashboard" element={<AdminDashboard />} />

          {/* Auditor Routes */}
          <Route path="/auditor-dashboard" element={<AuditorDashboard />} />

        </Routes>
      </Router>
    </>
  )
}

export default App
