import Card from "../../components/Card/Card";
import LogoutButton from "../../components/LogoutButton.jsx"
import './DashboardLayout.css'

function DashboardLayout({ children }) {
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
                {children}
            </div>
            <LogoutButton />
        </div>
    );
}

export default DashboardLayout