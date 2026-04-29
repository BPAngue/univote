import LoginPage from "./pages/LoginPage/LoginPage";
import VoterDashboard from "./pages/VoterDashboard/VoterDashboard";
import CandidateDashboard from "./pages/CandidateDashboard/CandidateDashboard";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import AuditorDashboard from "./pages/AuditorDashboard/AuditorDashboard";
import './App.css'

import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

function App() {
  return (
    <>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Voter Routes */}
          <Route path="/voter" element={<VoterDashboard />} />

          {/* Candidate Routes */}
          <Route path="/candidate" element={<CandidateDashboard />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Auditor Routes */}
          <Route path="/auditor" element={<AuditorDashboard />} />

        </Routes>
      </Router>
    </>
  )
}

export default App
