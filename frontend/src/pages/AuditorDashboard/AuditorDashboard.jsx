import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout.jsx";
import styles from './AuditorDashboard.module.css'

const VIEWS = [
    {
        id: "results",
        label: "RESULTS",
        title: "Election Results",
        description:
            "Showing the consolidated tally for the selected election — winners, total votes, and per-position breakdowns will appear here.",
    },
    {
        id: "barchart",
        label: "SHOW BARCHART",
        title: "Bar Chart",
        description:
            "A bar chart comparing total votes received by each candidate, grouped by position. Useful for quick visual comparison of vote counts.",
    },
    {
        id: "linegraph",
        label: "SHOW LINE GRAPH",
        title: "Line Graph",
        description:
            "A line graph tracking voting activity over time, highlighting peaks and momentum throughout the election period.",
    },
    {
        id: "scatterplot",
        label: "SHOW SCATTER PLOT",
        title: "Scatter Plot",
        description:
            "A scatter plot correlating voter demographics (e.g., year level or college) with candidate preference to surface trends.",
    },
    {
        id: "apathy",
        label: "SHOW APATHY INDEX",
        title: "Apathy Index",
        description:
            "The apathy index measures the proportion of eligible voters who did not cast a ballot — lower is better for democratic participation.",
    },
];

const ACTIVE_VIEW_KEY = "auditor-dashboard-active-view";
const VALID_VIEW_IDS = VIEWS.map((v) => v.id);

function AuditorDashboard() {
    const [activeElection, setActiveElection] = useState("2026");

    const [activeView, setActiveView] = useState(() => {
        if (typeof window === "undefined") return "results";
        const stored = window.localStorage.getItem(ACTIVE_VIEW_KEY);
        return VALID_VIEW_IDS.includes(stored) ? stored : "results";
    });

    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    useEffect(() => {
        window.localStorage.setItem(ACTIVE_VIEW_KEY, activeView);
    }, [activeView]);

    const currentView = VIEWS.find((v) => v.id === activeView) ?? VIEWS[0];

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
                {VIEWS.map((view) => (
                    <button
                        key={view.id}
                        className={
                            activeView === view.id ? styles.activeView : ""
                        }
                        onClick={() => setActiveView(view.id)}
                    >
                        {view.label}
                    </button>
                ))}
            </div>

            <div className={styles.descriptionRow}>
                <p className={styles.reportDescription}>
                    {currentView.description}
                </p>
                <button
                    type="button"
                    className={styles.printButton}
                    onClick={() => window.print()}
                >
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <polyline points="6 9 6 2 18 2 18 9" />
                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                        <rect x="6" y="14" width="12" height="8" />
                    </svg>
                    PRINT REPORT
                </button>
            </div>

            <div className={`${styles.contentBox} printable`}>
                <p className={styles.viewPlaceholder}>
                    (Placeholder content — chart / data for the
                    &ldquo;{currentView.label}&rdquo; tab will render here.)
                </p>
            </div>
        </DashboardLayout>
    );
}

export default AuditorDashboard
