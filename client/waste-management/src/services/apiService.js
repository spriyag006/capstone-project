
import axios from "axios";

const API_URL = "http://localhost:5000/";

// Check Server Status
export const checkStatus = () => {
    return axios.get(API_URL);
};

// Fetch All Reports
export const fetchAllReports = () => {
    return axios.get(API_URL + "reports");
};

// Fetch My Reports
export const fetchMyReports = (userId) => {
    return axios.get(
        API_URL + "reports/my",
        { params: { userId } }
    );
};

// Fetch Report By MongoDB ID
export const fetchReportById = (id) => {
    return axios.get(API_URL + "reports/" + id);
};

// Add Report
export const addReportToDB = (newReport) => {
    return axios.post(API_URL + "reports", newReport);
};

// Edit Report
export const updateReportInDB = (reportid, data) => {
    return axios.put(
        API_URL + "reports/" + reportid,
        data
    );
};

// Update Status
export const updateReportStatusInDB = (reportid, status) => {
    return axios.patch(
        API_URL + "reports/" + reportid + "/status",
        { status }
    );
};

// Delete Report
export const deleteReportFromDB = (reportid, data) => {
    return axios.delete(
        API_URL + "reports/" + reportid,
        { data }
    );
};
