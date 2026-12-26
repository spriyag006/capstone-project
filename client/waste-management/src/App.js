import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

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
    fetchMyReports,
    addReportToDB,
    updateReportInDB,
    deleteReportFromDB,
    clearAuthSession,
    getAuthToken,
    getStoredUser
} from "./services/apiService";

import "./App.css";

function ProtectedRoute({ role, children }) {
    const token = getAuthToken();
    const user = getStoredUser();

    if (!token || !user || (role && user.role !== role)) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function AppRoutes() {

    const [reports, setReports] = useState([]);

    // Fetch only the reports the logged-in role is allowed to see
    const loadReports = async () => {
        try {
            const user = getStoredUser();
            if (!getAuthToken() || !user) {
                setReports([]);
                return;
            }

            const response = user.role === "admin"
                ? await fetchAllReports()
                : await fetchMyReports();

            setReports(response.data);
        } catch (error) {
            console.log("Fetch Error:", error.response?.data || error.message);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    const logout = () => {
        clearAuthSession();
        setReports([]);
    };

    // Add Report
    const Addreport = async (newreport) => {
        try {
            const response = await addReportToDB(newreport);
            await loadReports();
            return response.data.report;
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
            const response = await updateReportInDB(updatedReport.reportid, {
                area: updatedReport.area,
                landmark: updatedReport.landmark,
                description: updatedReport.description,
                wasteType: updatedReport.wasteType
            });

            await loadReports();
            return response.data;
        } catch (error) {
            console.log("Update Error:", error.response?.data || error.message);
            throw error;
        }
    };

    // Delete Report
    const deleteReport = async (reportid) => {
        try {
            await deleteReportFromDB(reportid);
            await loadReports();
        } catch (error) {
            console.log("Delete Error:", error.response?.data || error.message);
            throw error;
        }
    };

    return (
        <Routes>

            <Route path="/" element={<LoginHome />} />
            <Route path="/login" element={<LoginHome />} />
            <Route path="/register" element={<Register />} />

            {/* User Pages */}
            <Route
                path="/userdashboard"
                element={
                    <ProtectedRoute role="user">
                        <UserDashboard reports={reports} onLogout={logout} />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/reportgarbage"
                element={
                    <ProtectedRoute role="user">
                        <Reportgarbage Addreport={Addreport} />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/myreport"
                element={
                    <ProtectedRoute role="user">
                        <MyReport
                            reports={reports}
                            updateReport={updateReport}
                            deleteReport={deleteReport}
                        />
                    </ProtectedRoute>
                }
            />

            {/* Admin Pages */}
            <Route
                path="/admindashboard"
                element={
                    <ProtectedRoute role="admin">
                        <AdminDashboard reports={reports} onLogout={logout} />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/allreports"
                element={
                    <ProtectedRoute role="admin">
                        <AllReports reports={reports} />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/reportdetails/:id"
                element={
                    <ProtectedRoute role="admin">
                        <ReportDetails
                            reports={reports}
                            deleteReport={deleteReport}
                        />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/statusupdate/:id"
                element={
                    <ProtectedRoute role="admin">
                        <StatusUpdate
                            reports={reports}
                            refreshReports={loadReports}
                        />
                    </ProtectedRoute>
                }
            />

            <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppRoutes />
        </BrowserRouter>
    );
}

export default App;
