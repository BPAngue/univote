import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout.jsx";
import styles from './AuditorDashboard.module.css'

function AuditorDashboard() {
    const [activeElection, setActiveElection] = useState("2026");

    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    const sidebar = (
        <>
            <button
                className={activeElection === "2026" ? "active" : ""}
                onClick={() => setActiveElection("2026")}
            >
                2026 SC ELECTIONS
            </button>
            <button
                className={activeElection === "2025" ? "active" : ""}
                onClick={() => setActiveElection("2025")}
            >
                2025 SC ELECTIONS
            </button>
            <button
                className={activeElection === "2024" ? "active" : ""}
                onClick={() => setActiveElection("2024")}
            >
                2024 SC ELECTIONS
            </button>
        </>
    );

    return (
        <DashboardLayout sidebar={sidebar}>
            <div className={styles.header}>
                <h1>{activeElection} Student Council Elections</h1>
                <h2>RESULTS</h2>
                <p>(as of April 29, 2026)</p>
            </div>

            <div className={styles.buttons}>
                <button>RESULTS</button>
                <button>SHOW BARCHART</button>
                <button>SHOW LINE GRAPH</button>
                <button>SHOW SCATTER PLOT</button>
                <button>SHOW APATHY INDEX</button>
            </div>

            <div className={styles.contentBox}>
                <p>Chart / Data goes here</p>
            </div>
        </DashboardLayout>
    );
}

export default AuditorDashboard
