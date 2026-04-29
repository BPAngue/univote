import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { logoutUser } from "../utils/logout.jsx";
import logout from "../assets/logout.png"

function LogoutButton() {
    const [logoutConfirmed, setLogoutConfirmed] = useState(false);
    const navigate = useNavigate();

    return(
        <>
            <img src={logout} alt="Logout" className="logout-button" onClick={() => setLogoutConfirmed(true)} />
            {
                logoutConfirmed && (
                    <>
                        <div className="overlay" onClick={() => setLogoutConfirmed(false)} ></div>
                        <div className="submission-message">
                            <p>
                                Log out from your account?
                            </p>
                            <div>
                                <button onClick={() => logoutUser(navigate, "/login")}>YES</button>
                                <button onClick={() => setLogoutConfirmed(false)}>NO</button>
                            </div>
                        </div>
                    </>
                )
            }
        </>
    );
}

export default LogoutButton