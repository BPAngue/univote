import React, { useState, useEffect } from "react";
import LogoutButton from "../../components/LogoutButton.jsx"
import Card from "../../components/Card/Card";
import './AdminDashboard.css'

function AdminDashboard() {
    useEffect(() => {
        document.body.classList.add("dashboard-bg");
        document.body.classList.remove("login-bg");
        return () => document.body.classList.remove("dashboard-bg");
    }, []);
    

    return(
        <div>
            <h1>ADMIN DASHBOARD</h1>
        </div>
    );
}  

export default AdminDashboard