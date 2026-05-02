import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LogoutButton from "../../components/LogoutButton.jsx"
import Card from "../../components/Card/Card";
import api from "../../api"
import thumbsUp from "../../assets/thumbs-up.png";
import styles from './CandidateDashboard.module.css'

function CandidateDashboard() {
    const navigate = useNavigate();
    const [hasVotingReceipt, setHasVotingReceipt] = useState(false)

    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    useEffect(() => {
        let cancelled = false
        api
            .get("/api/voters/voting-receipt/")
            .then((res) => {
                if (!cancelled) setHasVotingReceipt(Boolean(res.data?.ballot))
            })
            .catch(() => {
                if (!cancelled) setHasVotingReceipt(false)
            })
        return () => {
            cancelled = true
        }
    }, [])

    return (
        <div className={styles.candidateDashboard}>
            <LogoutButton />
            <Card
                className={styles.candidateDashboardCard}
                title="UniVote"
                description="University-wide Student Council Election Management System"
            >
                <div>
                    <button
                        type="button"
                        className={styles.manageProfileButton}
                        onClick={() => navigate("/candidate-profile")}
                    >
                        <img src={thumbsUp} alt="" />
                        Manage Profile
                    </button>
                </div>
                <div>
                    <button
                        type="button"
                        className={styles.voteButton}
                        onClick={() =>
                            navigate(
                                hasVotingReceipt
                                    ? "/voter-receipt"
                                    : "/voter-vote"
                            )
                        }
                    >
                        <img src={thumbsUp} alt="" />
                        {hasVotingReceipt
                            ? "View Voting Receipt"
                            : "Vote"}
                    </button>
                </div>
            </Card>
        </div>
    );
}

export default CandidateDashboard
