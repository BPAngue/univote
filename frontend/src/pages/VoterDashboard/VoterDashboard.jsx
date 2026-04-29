import { useEffect } from "react"
import LogoutButton from "../../components/LogoutButton.jsx"
import Card from "../../components/Card/Card.jsx"
import thumbsUp from "../../assets/thumbs-up.png"
import styles from './VoterDashboard.module.css'

function VoterDashboard() {
    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    return (
        <div className={styles.voterDashboard}>
            <LogoutButton />
            <Card
                className={styles.voterDashboardCard}
                title="UniVote"
                description="University-wide Student Council Election Management System"
            >
                <div>
                    <button className={styles.voterVoteButton}>
                        <img src={thumbsUp} alt="Vote" />
                        Vote
                    </button>
                </div>
            </Card>
        </div>
    );
}

export default VoterDashboard
