import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout.jsx";
import styles from './AdminDashboard.module.css'

const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 11 }, (_, i) => CURRENT_YEAR + i);

const POSITIONS = ["Chairperson", "Vice Chairperson", "Councilor"];

const INITIAL_CANDIDATE = {
    firstName: "",
    lastName: "",
    alias: "",
    studentNumber: "",
    party: "",
    description: "",
    position: "",
};

const REPORTS = [
    {
        id: "heatmap",
        label: "VIEW HEATMAP",
        title: "Voting Heatmap",
        description:
            "A heatmap visualization showing voter activity intensity across colleges, year levels, and time of day. Hot spots indicate high turnout.",
    },
    {
        id: "velocity",
        label: "VIEW VOTE VELOCITY",
        title: "Vote Velocity",
        description:
            "Tracks how quickly votes are coming in over time, helping identify peak voting periods and potential drop-offs throughout the election.",
    },
];

function daysInMonth(monthIndex, year) {
    return new Date(year, monthIndex + 1, 0).getDate();
}

const ACTIVE_SECTION_KEY = "admin-dashboard-active-section";
const ACTIVE_REPORT_KEY = "admin-dashboard-active-report";
const VALID_SECTIONS = ["elections", "candidates", "reports"];
const VALID_REPORT_IDS = REPORTS.map((r) => r.id);

function AdminDashboard() {
    const [activeSection, setActiveSection] = useState(() => {
        if (typeof window === "undefined") return "elections";
        const stored = window.localStorage.getItem(ACTIVE_SECTION_KEY);
        return VALID_SECTIONS.includes(stored) ? stored : "elections";
    });

    const [activeReport, setActiveReport] = useState(() => {
        if (typeof window === "undefined") return REPORTS[0].id;
        const stored = window.localStorage.getItem(ACTIVE_REPORT_KEY);
        return VALID_REPORT_IDS.includes(stored) ? stored : REPORTS[0].id;
    });

    useEffect(() => {
        window.localStorage.setItem(ACTIVE_SECTION_KEY, activeSection);
    }, [activeSection]);

    useEffect(() => {
        window.localStorage.setItem(ACTIVE_REPORT_KEY, activeReport);
    }, [activeReport]);

    const currentReport =
        REPORTS.find((r) => r.id === activeReport) ?? REPORTS[0];

    const [startMonth, setStartMonth] = useState(2);
    const [startDay, setStartDay] = useState(1);
    const [startYear, setStartYear] = useState(CURRENT_YEAR);
    const [startTime, setStartTime] = useState("08:00");

    const [endMonth, setEndMonth] = useState(2);
    const [endDay, setEndDay] = useState(31);
    const [endYear, setEndYear] = useState(CURRENT_YEAR);
    const [endTime, setEndTime] = useState("17:00");

    const [candidateForm, setCandidateForm] = useState(INITIAL_CANDIDATE);
    const [candidates, setCandidates] = useState([]);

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

    const formatTime = (value) => {
        const [hStr, mStr] = value.split(":");
        const h = Number(hStr);
        const m = Number(mStr);
        const period = h >= 12 ? "PM" : "AM";
        const hour12 = ((h + 11) % 12) + 1;
        return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
    };

    const updateCandidateField = (field) => (e) => {
        setCandidateForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

    const handleAddCandidate = () => {
        if (!candidateForm.firstName.trim() || !candidateForm.lastName.trim()) {
            return;
        }
        setCandidates((prev) => [
            ...prev,
            { ...candidateForm, id: Date.now() },
        ]);
        setCandidateForm(INITIAL_CANDIDATE);
    };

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
            <button className="uploadCsv" type="button">
                <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                UPLOAD VOTER'S CSV
            </button>
        </>
    );

    return (
        <DashboardLayout sidebar={sidebar}>
            <div className={styles.header}>
                <h1>2026 Student Council Elections</h1>
                {activeSection === "elections" && <h2>Voting Period</h2>}
                {activeSection === "candidates" && <h2>Manage Candidates</h2>}
                {activeSection === "reports" && <h2>Reports</h2>}
            </div>

            {activeSection === "elections" && (
                <>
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
                            <input
                                type="time"
                                className={styles.timeInput}
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                            />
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
                            <input
                                type="time"
                                className={styles.timeInput}
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                            />
                        </div>
                    </div>

                    <button className={styles.publishButton}>Publish Date</button>

                    <h2 className={styles.sectionTitle}>Election Overview</h2>
                    <div className={styles.contentBox}>
                        <p>
                            Voting will run from{" "}
                            <strong>
                                {MONTHS[startMonth]} {startDay}, {startYear} at {formatTime(startTime)}
                            </strong>{" "}
                            to{" "}
                            <strong>
                                {MONTHS[endMonth]} {endDay}, {endYear} at {formatTime(endTime)}
                            </strong>.
                        </p>
                    </div>
                </>
            )}

            {activeSection === "candidates" && (
                <>
                    <div className={styles.candidateForm}>
                        <div className={styles.formRow}>
                            <input
                                type="text"
                                className={styles.formInput}
                                placeholder="First Name"
                                value={candidateForm.firstName}
                                onChange={updateCandidateField("firstName")}
                            />
                            <input
                                type="text"
                                className={styles.formInput}
                                placeholder="Last Name"
                                value={candidateForm.lastName}
                                onChange={updateCandidateField("lastName")}
                            />
                            <input
                                type="text"
                                className={styles.formInput}
                                placeholder="Alias"
                                value={candidateForm.alias}
                                onChange={updateCandidateField("alias")}
                            />
                        </div>
                        <div className={styles.formRow}>
                            <input
                                type="text"
                                className={styles.formInput}
                                placeholder="Student Number"
                                value={candidateForm.studentNumber}
                                onChange={updateCandidateField("studentNumber")}
                            />
                            <input
                                type="text"
                                className={styles.formInput}
                                placeholder="Party"
                                value={candidateForm.party}
                                onChange={updateCandidateField("party")}
                            />
                            <input
                                type="text"
                                className={styles.formInput}
                                placeholder="Description"
                                value={candidateForm.description}
                                onChange={updateCandidateField("description")}
                            />
                        </div>
                        <select
                            className={styles.positionSelect}
                            value={candidateForm.position}
                            onChange={updateCandidateField("position")}
                        >
                            <option value="" disabled hidden>Position</option>
                            {POSITIONS.map((p) => (
                                <option key={p} value={p}>{p}</option>
                            ))}
                        </select>
                        <div className={styles.formActions}>
                            <button
                                className={styles.addButton}
                                onClick={handleAddCandidate}
                            >
                                Add Candidate
                            </button>
                        </div>
                    </div>

                    <h2 className={styles.sectionTitle}>List of Candidates</h2>
                    <div className={styles.contentBox}>
                        {candidates.length === 0 ? (
                            <p className={styles.emptyText}>
                                No candidates added yet. Fill out the form above to add one.
                            </p>
                        ) : (
                            <ul className={styles.candidateList}>
                                {candidates.map((c) => (
                                    <li key={c.id} className={styles.candidateItem}>
                                        <span className={styles.candidateName}>
                                            {c.firstName} {c.lastName}
                                            {c.alias && <em> &ldquo;{c.alias}&rdquo;</em>}
                                        </span>
                                        {c.position && (
                                            <span className={styles.candidatePosition}>
                                                {c.position}
                                            </span>
                                        )}
                                        {c.party && (
                                            <span className={styles.candidateParty}>
                                                {c.party}
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </>
            )}

            {activeSection === "reports" && (
                <>
                    <div className={styles.buttons}>
                        {REPORTS.map((report) => (
                            <button
                                key={report.id}
                                className={
                                    activeReport === report.id
                                        ? styles.activeReport
                                        : ""
                                }
                                onClick={() => setActiveReport(report.id)}
                            >
                                {report.label}
                            </button>
                        ))}
                    </div>

                    <div className={styles.descriptionRow}>
                        <p className={styles.reportDescription}>
                            {currentReport.description}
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
                            &ldquo;{currentReport.label}&rdquo; tab will render
                            here.)
                        </p>
                    </div>
                </>
            )}
        </DashboardLayout>
    );
}

export default AdminDashboard
