import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout.jsx";
import styles from './AdminDashboard.module.css'

const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 11 }, (_, i) => CURRENT_YEAR + i);

function daysInMonth(monthIndex, year) {
    return new Date(year, monthIndex + 1, 0).getDate();
}

function AdminDashboard() {
    const [activeSection, setActiveSection] = useState("elections");

    const [startMonth, setStartMonth] = useState(2);
    const [startDay, setStartDay] = useState(1);
    const [startYear, setStartYear] = useState(CURRENT_YEAR);

    const [endMonth, setEndMonth] = useState(2);
    const [endDay, setEndDay] = useState(31);
    const [endYear, setEndYear] = useState(CURRENT_YEAR);

    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    const startDays = Array.from(
        { length: daysInMonth(startMonth, startYear) },
        (_, i) => i + 1
    );
    const endDays = Array.from(
        { length: daysInMonth(endMonth, endYear) },
        (_, i) => i + 1
    );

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

            <div className={styles.dateRange}>
                <div className={styles.dateRow}>
                    <span className={styles.dateLabel}>Start:</span>
                    <select
                        className={styles.dateSelect}
                        value={startMonth}
                        onChange={(e) => setStartMonth(Number(e.target.value))}
                    >
                        {MONTHS.map((m, i) => (
                            <option key={m} value={i}>{m}</option>
                        ))}
                    </select>
                    <select
                        className={styles.dateSelect}
                        value={startDay}
                        onChange={(e) => setStartDay(Number(e.target.value))}
                    >
                        {startDays.map((d) => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                    <select
                        className={styles.dateSelect}
                        value={startYear}
                        onChange={(e) => setStartYear(Number(e.target.value))}
                    >
                        {YEARS.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                <div className={styles.dateRow}>
                    <span className={styles.dateLabel}>End:</span>
                    <select
                        className={styles.dateSelect}
                        value={endMonth}
                        onChange={(e) => setEndMonth(Number(e.target.value))}
                    >
                        {MONTHS.map((m, i) => (
                            <option key={m} value={i}>{m}</option>
                        ))}
                    </select>
                    <select
                        className={styles.dateSelect}
                        value={endDay}
                        onChange={(e) => setEndDay(Number(e.target.value))}
                    >
                        {endDays.map((d) => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                    <select
                        className={styles.dateSelect}
                        value={endYear}
                        onChange={(e) => setEndYear(Number(e.target.value))}
                    >
                        {YEARS.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            <button className={styles.publishButton}>Publish Date</button>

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
