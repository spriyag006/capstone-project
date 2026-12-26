import React from "react";
import { useNavigate } from "react-router-dom";

function UserDashboard({ reports, onLogout }) {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "null");

    const myReports = reports.filter(
        (report) => Number(report.reportedBy?.userid) === Number(user?.userid)
    );

    const totalReports = myReports.length;
    const reported = myReports.filter((r) => r.status === "Reported").length;
    const inProgress = myReports.filter((r) => r.status === "In progress").length;
    const collected = myReports.filter((r) => r.status === "Collected").length;

    return (
        <div className="section">
            <h2>User Dashboard</h2>
            <h3>Welcome {user?.username || "User"}!</h3>

            <div className="card">
                <h3>Total Reports : {totalReports}</h3>
                <h3>Reported : {reported}</h3>
                <h3>In Progress : {inProgress}</h3>
                <h3>Collected : {collected}</h3>
            </div>

            <div>
                <button onClick={() => navigate("/reportgarbage")}>
                    Report Garbage
                </button>
                <button onClick={() => navigate("/myreport")}>
                    My Reports
                </button>
                <button onClick={onLogout}>
                    Logout
                </button>
            </div>
        </div>
    );
}

export default UserDashboard;