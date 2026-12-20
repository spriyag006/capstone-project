
import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginHome from "./components/login";
import Register from "./components/Register";

import UserDashboard from "./components/user/UserDashboard";
import Reportgarbage from "./components/user/ReportGarbage";
import MyReport from "./components/user/MyReports";

import AdminDashboard from "./components/admin/AdminDashboard";
import AllReports from "./components/admin/AllReports";
import ReportDetails from "./components/admin/ReportDetails";
import StatusUpdate from "./components/admin/StatusUpdate";

import {
    fetchAllReports,
    addReportToDB,
    updateReportInDB,
    deleteReportFromDB
} from "./services/apiService";

import "./App.css";

function App() {

    const [reports, setReports] = useState([]);

    // Fetch reports from MongoDB
    const loadReports = async () => {
        try {
            const response = await fetchAllReports();
            setReports(response.data);
        } catch (error) {
            console.log("Fetch Error:", error);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    // Add Report
    const Addreport = async (newreport) => {
        try {
            const response = await addReportToDB(newreport);

            // IMPORTANT: Backend returns report inside response.data.report
            const savedReport = response.data.report;

            await loadReports();

            return savedReport;

            return savedReport;

        } catch (error) {
            console.log(
                "Add Report Error:",
                error.response?.data || error.message
            );

            throw error;
        }
    };

    // Edit Report
    const updateReport = async (updatedReport) => {
        try {
            const response = await updateReportInDB(
                updatedReport.reportid,
                {
                    userId: JSON.parse(localStorage.getItem("user"))?.userid,
                    area: updatedReport.area,
                    landmark: updatedReport.landmark,
                    description: updatedReport.description,
                    wasteType: updatedReport.wasteType
                }
            );

            await loadReports();

            return response.data;

        } catch (error) {
            console.log("Update Error:", error.response?.data || error.message);
            throw error;
        }
    };

    // Update Status
    

    // Delete Report
    const deleteReport = async (reportid) => {
    try {
        const user = JSON.parse(localStorage.getItem("user"));

        await deleteReportFromDB(reportid, {
            userId: user?.userid,
            role: user?.role
        });

        await loadReports();

    } catch (error) {
        console.log("Delete Error:", error.response?.data || error.message);
        throw error;
    }
};
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<LoginHome />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<LoginHome />} />

                {/* User Pages */}
                <Route
                    path="/userdashboard"
                    element={<UserDashboard reports={reports} />}
                />

                <Route
                    path="/reportgarbage"
                    element={<Reportgarbage Addreport={Addreport} />}
                />

                <Route
                    path="/myreport"
                    element={
                        <MyReport
                            reports={reports}
                            updateReport={updateReport}
                            deleteReport={deleteReport}
                        />
                    }
                />

                {/* Admin Pages */}
                <Route
                    path="/admindashboard"
                    element={<AdminDashboard reports={reports} />}
                />

                <Route
                    path="/allreports"
                    element={<AllReports reports={reports} />}
                />

                <Route
                    path="/reportdetails/:id"
                    element={
                        <ReportDetails
                            reports={reports}
                            deleteReport={deleteReport}
                        />
                    }
                />

                <Route
                    path="/statusupdate/:id"
                    element={
                        <StatusUpdate
                            reports={reports}
                             refreshReports={loadReports}
                        />
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
