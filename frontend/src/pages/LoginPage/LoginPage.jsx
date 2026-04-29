import React, { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Card from "../../components/Card/Card.jsx"
import LoginForm from "../../components/LoginForm/LoginForm.jsx"
import "./LoginPage.css"

function LoginPage() {
    useEffect(() => {
        document.body.classList.add("login-bg");
        return () => document.body.classList.remove("login-bg");
    }, [])

    const location = useLocation();
    
    return(
        <div className="login-page">
            <Card title="UniVote" description="University-wide Student Council Election Management System">
                <LoginForm />
            </Card>
        </div>
    );
}  

export default LoginPage