import React, { useEffect } from "react";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout.jsx";
import './AuditorDashboard.css'

function AuditorDashboard() {
    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    return(
        <DashboardLayout>
            <div className="header">
                <h1>2026 Student Council Elections</h1>
                <h2>RESULTS</h2>
                <p>(as of April 29, 2026)</p>
            </div>

            <div className="buttons">
                <button>RESULTS</button>
                <button>SHOW BARCHART</button>
                <button>SHOW LINE GRAPH</button>
                <button>SHOW SCATTER PLOT</button>
                <button>SHOW APATHY INDEX</button>
            </div>

            <div className="content-box">
                <p>Chart / Data goes here</p>
            </div>
        </DashboardLayout>
    );
}  

export default AuditorDashboard 