import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api'
import './LoginForm.css'

function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const res = await api.post("/api/login/", {
                email,
                password
            })

            const data = res.data

            // debugging
            console.log(data)

            // save token
            localStorage.setItem("token", data.access)

            // redirect based on role
            switch (data.role) {
                case "admin":
                    navigate("/admin-dashboard")
                    break;
                case "auditor":
                    navigate("/auditor-dashboard")
                    break;
                case "candidate":
                    navigate("/candidate-dashboard")
                    break;
                case "voter":
                    navigate("/voter-dashboard")
                    break;
                default:
                    navigate("/unauthorized");
            }
        } catch (error) {
            console.error("Login error:", error); // debugging
            setError("Invalid credentials");
        }
    };

    return(
        <form onSubmit={handleSubmit}>
            <div>
                <input type="text" placeholder='UP Mail' value={email} onChange={(e) => setEmail(e.target.value)} required/>
            </div>
            <div>
                <input type="password" placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)} required/>
            </div>
            <button type="submit">LOGIN</button>
            {error && <p style={{color: "white"}}>{error}</p>}
        </form>
    );
}

export default LoginForm