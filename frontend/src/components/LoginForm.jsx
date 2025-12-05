import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import "../styles/LoginForm.css"

// 1. Accept the 'role' prop here
export default function LoginForm({ role }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const response = await axios.post("http://localhost:8000/api/login/", {
                email,
                password,
                role
            });
            
            console.log("Login successful:", response.data);
            const destination = response.data.redirect_url; 
            navigate(destination);
        } catch (error) {
            console.error(error); // Helpful for debugging
            setError("Invalid email or password");
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <input type="text" placeholder='UP Mail'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                />
            </div>
            <div>
                <input type="password" placeholder='Password' 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                />
            </div>

            <button>LOGIN</button>
            {error && <p style={{color: "white"}}>{error}</p>}

        </form>
    );
}