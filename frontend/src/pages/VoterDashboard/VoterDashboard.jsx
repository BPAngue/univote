import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import LogoutButton from "../../components/LogoutButton.jsx"
import Card from "../../components/Card/Card.jsx"
import thumbsUp from "../../assets/thumbs-up.png"
import './VoterDashboard.css'
import '../../utils/logout_utils.css'

function VoterDashboard() {
    const navigate = useNavigate();
    const [logoutConfirmed, setLogoutConfirmed] = useState(false);
    
    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);

    return(
        <div className="voter-dashboard">
            <LogoutButton />
            <Card className="voter-dashboard-card" title="UniVote" description="University-wide Student Council Election Management System">
                <div>
                    <button className="voter-vote-button">
                        <img src={thumbsUp} alt="Vote" />
                        Vote
                    </button>
                </div>
            </Card>
        </div>
    );
}  

export default VoterDashboard