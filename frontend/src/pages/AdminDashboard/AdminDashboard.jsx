import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout.jsx";
import styles from './AdminDashboard.module.css'

function AdminDashboard() {
    const [activeSection, setActiveSection] = useState("elections");

    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    const sidebar = (
        <>
            <button
                className={activeSection === "elections" ? "active" : ""}
                onClick={() => setActiveSection("elections")}
            >
                MANAGE ELECTIONS
            </button>
            <button
                className={activeSection === "candidates" ? "active" : ""}
                onClick={() => setActiveSection("candidates")}
            >
                MANAGE CANDIDATES
            </button>
            <button
                className={activeSection === "reports" ? "active" : ""}
                onClick={() => setActiveSection("reports")}
            >
                VIEW REPORTS
            </button>
        </>
    );

    return (
        <DashboardLayout sidebar={sidebar}>
            <div className={styles.header}>
                <h1>2026 Student Council Elections</h1>
                <h2>Voting Period</h2>
            </div>

            <div className={styles.buttons}>
                <button>VIEW HEATMAP</button>
                <button>VIEW VOTE VELOCITY</button>
            </div>

            <h2 className={styles.sectionTitle}>List of Candidates</h2>

            <div className={styles.contentBox}>
                <p>Admin Specific content here</p>
            </div>
        </DashboardLayout>
    );
}

export default AdminDashboard
