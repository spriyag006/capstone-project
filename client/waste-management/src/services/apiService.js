import axios from "axios";

const API_URL = "https://waste-management-api-4q8d.onrender.com";
const TOKEN_KEY = "authToken";
const USER_KEY = "user";

const api = axios.create({ baseURL: API_URL });

// Attach the signed auth token to every request.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Clear stale credentials if the server rejects the session.
api.interceptors.response.use(
    (response) => response,
    (error) => {

        // Login credentials wrong என்றால் session-ஐ clear செய்ய வேண்டாம்
        if (
            error.response?.status === 401 &&
            !error.config?.url?.includes("login")
        ) {
            clearAuthSession();

            if (window.location.pathname !== "/") {
                window.location.href = "/";
            }
        }

        return Promise.reject(error);
    }
);

export const clearAuthSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};

export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);

export const getStoredUser = () => {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY) || "null");
    } catch (error) {
        return null;
    }
};

export const saveAuthSession = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
};

// Authentication
export const loginUser = (data) => api.post("login", data);
export const registerUser = (data) => api.post("register", data);

// Check Server Status
export const checkStatus = () => api.get("");

// Fetch All Reports (admin only)
export const fetchAllReports = () => api.get("reports");

// Fetch My Reports
export const fetchMyReports = () => api.get("reports/my");

// Fetch Report By MongoDB ID
export const fetchReportById = (id) => api.get("reports/" + id);

// Add Report
export const addReportToDB = (newReport) => api.post("reports", newReport);

// Edit Report
export const updateReportInDB = (reportid, data) =>
    api.put("reports/" + reportid, data);

// Update Status (admin only)
export const updateReportStatusInDB = (reportid, status) =>
    api.patch("reports/" + reportid + "/status", { status });

// Delete Report
export const deleteReportFromDB = (reportid) =>
    api.delete("reports/" + reportid);
