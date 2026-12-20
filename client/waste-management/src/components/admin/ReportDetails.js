
import React from "react";
import { useParams, useNavigate } from "react-router-dom";

function ReportDetails({ reports, deleteReport }) {

    const { id } = useParams();
    const navigate = useNavigate();

    const report = reports.find(
        (item) => String(item._id) === String(id)
    );

    if (!report) {
        return <h2>Report Not Found</h2>;
    }

    // Delete Report
    const handleDelete = () => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this report?"
        );

        if (confirmDelete) {

            deleteReport(report.reportid);

            alert("Report Deleted Successfully!");

            navigate("/allreports");
        }
    };

    return (

        <div>

            <h2>Report Details</h2>

            <p>Report ID: {report.reportid}</p>
            <p>Area: {report.area}</p>
            <p>Landmark: {report.landmark}</p>
            <p>Description: {report.description}</p>
            <p>Waste Type: {report.wasteType}</p>
            <p>Status: {report.status}</p>

            <p>
                Date: {report.date
                    ? new Date(report.date).toLocaleDateString()
                    : "Not available"}
            </p>

            <button
                onClick={() =>
                    navigate(`/statusupdate/${report._id}`)
                }
            >
                Update Status
            </button>

            <button onClick={handleDelete}>
                Delete Report
            </button>

            <button onClick={() => navigate("/allreports")}>
                Back
            </button>

        </div>
    );
}

export default ReportDetails;
