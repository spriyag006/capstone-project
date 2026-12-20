import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
function MyReport({ reports, updateReport, deleteReport }) {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"));

    // Intha user oda reports mattum
    const myReports = reports.filter(
        (report) => Number(report.reportedBy?.userid) === Number(user?.userid)
    );

    const [selectedreport, setselectedReport] = useState(null);
    const [isediting, setisediting] = useState(false);
    const [formdata, setformdata] = useState({});

    // View report
    const handleview = (report) => {
        setselectedReport(report);
        setformdata({ ...report });
        setisediting(false);
    };

    // Edit report (Reported status la mattum)
    const handleEdit = () => {
        if (selectedreport.status !== "Reported") {
            alert("Only Reported reports can be edited");
            return;
        }
        setisediting(true);
    };

    // Input changes
    const handleChange = (event) => {
        const { name, value } = event.target;
        setformdata({ ...formdata, [name]: value });
    };

    // Save updated report
    const handleUpdate = async () => {
        try {
            await updateReport(formdata);
            setselectedReport(formdata);
            setisediting(false);
            alert("Report updated successfully!");
        } catch (error) {
            alert(error.response?.data?.message || "Update failed");
        }
    };

    // Delete report
    const handleDelete = async (reportid) => {
        if (window.confirm("Are you sure you want to delete this report?")) {
            try {
                await deleteReport(reportid);
                setselectedReport(null);
                setisediting(false);
            } catch (error) {
                alert(error.response?.data?.message || "Delete failed");
            }
        }
    };

    return (
        <div className="my-reports">

            <h1>My Reports</h1>

            <div>
                {myReports.length === 0 ? (
                    <p>No Data Available</p>
                ) : (
                    myReports.map((report) => (
                        <div
                            key={report._id}
                            className="card report-card"
                            onClick={() => handleview(report)}
                        >
                            <h3>Report ID: {report.reportid}</h3>
                            <p>Area: {report.area}</p>
                            <p>Status: {report.status}</p>
                            <p>
                                Created: {
                                    report.createdAt
                                        ? new Date(report.createdAt).toLocaleString()
                                        : "Not available"
                                }
                            </p>
                        </div>
                    ))
                )}
              

                <button onClick={() => navigate("/userdashboard")}>
                    Back to Dashboard
                </button>
            </div>

            {selectedreport && (
                <div className="report-details">

                    <h2>Report Details</h2>

                    <form>
                        <label>Report ID</label>
                        <input
                            type="number"
                            name="reportid"
                            value={formdata.reportid || ""}
                            readOnly
                        />

                        <label>Area</label>
                        <input
                            type="text"
                            name="area"
                            value={formdata.area || ""}
                            onChange={handleChange}
                            readOnly={!isediting}
                        />

                        <label>Landmark</label>
                        <input
                            type="text"
                            name="landmark"
                            value={formdata.landmark || ""}
                            onChange={handleChange}
                            readOnly={!isediting}
                        />

                        <label>Description</label>
                        <input
                            type="text"
                            name="description"
                            value={formdata.description || ""}
                            onChange={handleChange}
                            readOnly={!isediting}
                        />

                        <label>Waste Type</label>
                        <select
                            name="wasteType"
                            value={formdata.wasteType || ""}
                            onChange={handleChange}
                            disabled={!isediting}
                        >
                            <option value="Plastic">Plastic</option>
                            <option value="Organic">Organic</option>
                            <option value="General">General</option>
                        </select>

                        <label>Status</label>
                        <input
                            type="text"
                            value={formdata.status || ""}
                            readOnly
                        />

                        <label>Date</label>
                        <input
                            type="date"
                            name="date"
                            value={formdata.date ? formdata.date.slice(0, 10) : ""}
                            readOnly
                        />

                        <label>Created At</label>
                        <input
                            type="text"
                            value={
                                formdata.createdAt
                                    ? new Date(formdata.createdAt).toLocaleString()
                                    : "Not available"
                            }
                            readOnly
                        />
                    </form>

                    {isediting ? (
                        <button onClick={handleUpdate}>Save Changes</button>
                    ) : (
                        <button onClick={handleEdit}>Edit</button>
                    )}

                    <button onClick={() => handleDelete(selectedreport.reportid)}>
                        Delete
                    </button>

                    <button
                        onClick={() => {
                            setselectedReport(null);
                            setisediting(false);
                        }}
                    >
                        Close
                    </button>

                </div>
            )}

        </div>
    );
}

export default MyReport;