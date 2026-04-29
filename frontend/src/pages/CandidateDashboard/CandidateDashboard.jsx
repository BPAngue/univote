import React, { useState, useEffect } from "react";
import LogoutButton from "../../components/LogoutButton.jsx"
import { useNavigate } from "react-router-dom";
import Card from "../../components/Card/Card";
import thumbsUp from "../../assets/thumbs-up.png";
import './CandidateDashboard.css'

function CandidateDashboard() {
    const navigate = useNavigate();
    const [logoutConfirmed, setLogoutConfirmed] = useState(false);

    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    return(
        <div className="candidate-dashboard">
            <LogoutButton />
            <Card className="candidate-dashboard-card" title="UniVote" description="University-wide Student Council Election Management System">
                <div>
                    <button className="manage-profile-button">
                        <img src={thumbsUp} alt="Manage Profile" />
                        Manage Profile
                    </button>
                </div>
                <div>
                    <button className="vote-button">
                        <img src={thumbsUp} alt="Vote" />
                        Vote
                    </button>
                </div>
            </Card>
        </div>
    );
}  

export default CandidateDashboard