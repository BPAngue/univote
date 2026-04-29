import React, { useState, useEffect } from "react";
import LogoutButton from "../../components/LogoutButton.jsx"
import Card from "../../components/Card/Card";
import './AuditorDashboard.css'

function AuditorDashboard() {
    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    return(
        <div className="container">
            <Card className="voting-page-card" title="UniVote" description="University-wide Student Council Election Management System">
                <div className="menu">
                    <button>2026 SC ELECTIONS</button>
                    <button>2026 SC ELECTIONS</button>
                    <button>2026 SC ELECTIONS</button>
                </div>
            </Card>

            <div className="main-content">
                <div className="header">
                    <h1>2025 Student Council Elections</h1>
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
            </div>
            <LogoutButton />
        </div>
    );
}  

export default AuditorDashboard 