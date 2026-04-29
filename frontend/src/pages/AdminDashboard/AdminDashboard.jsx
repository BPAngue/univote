import React, { useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout.jsx";
import './AdminDashboard.css'

function AdminDashboard() {
    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);
    
    return(
        <DashboardLayout>
            <div className="header">
                <h1>2026 Student Council Elections</h1>
                <h2>Voting Period</h2>
            </div>

            <div className="buttons">
                <button>VIEW HEATMAP</button>
                <button>VIEW VOTE VELOCITY</button>
            </div>

            <h2>List of Candidates</h2>

            <div className="content-box">
                <p>Admin Specific content here</p>
            </div>
        </DashboardLayout>
    );
}  

export default AdminDashboard