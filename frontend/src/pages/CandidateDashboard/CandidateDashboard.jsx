import React, { useEffect } from "react";
import LogoutButton from "../../components/LogoutButton.jsx"
import Card from "../../components/Card/Card";
import thumbsUp from "../../assets/thumbs-up.png";
import styles from './CandidateDashboard.module.css'

function CandidateDashboard() {
    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    return (
        <div className={styles.candidateDashboard}>
            <LogoutButton />
            <Card
                className={styles.candidateDashboardCard}
                title="UniVote"
                description="University-wide Student Council Election Management System"
            >
                <div>
                    <button className={styles.manageProfileButton}>
                        <img src={thumbsUp} alt="Manage Profile" />
                        Manage Profile
                    </button>
                </div>
                <div>
                    <button className={styles.voteButton}>
                        <img src={thumbsUp} alt="Vote" />
                        Vote
                    </button>
                </div>
            </Card>
        </div>
    );
}

export default CandidateDashboard
