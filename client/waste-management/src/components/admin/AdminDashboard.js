
import React from "react";
import { useNavigate } from "react-router-dom";


function AdminDashboard({reports, onLogout}) {
    const navigate = useNavigate();
    
    const totalReports = reports.length;
    const collected = reports.filter((report) => report.status=== "Collected").length;
    const inProgress = reports.filter( (report) => report.status === "In progress" ).length;
    const reported = reports.filter( (report) => report.status === "Reported" ).length;

    
    return (
        <div className="section">
            <h2>Admin Dashboard</h2>
            <h3>Welcome Admin!</h3>

            <div className="card">
                <h3>Total Reports : {totalReports}</h3>
                <h3>Reported : {reported}</h3>
                <h3>Collected : {collected}</h3>
                <h3>In Progress : {inProgress}</h3>                   
            </div>
            <div>
              <button onClick={()=>navigate("/allreports")}>View Reports</button>
              <button onClick={onLogout}>Logout</button>

            </div>
        </div>
    );
}
export default AdminDashboard;
