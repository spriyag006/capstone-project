import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { updateReportStatusInDB } from "../../services/apiService";

function StatusUpdate({ reports, refreshReports }) {
    const { id } = useParams();
    const navigate = useNavigate();

    const report = reports.find(
        (item) => String(item._id) === String(id)
    );

    const [status, setStatus] = useState(
        report ? report.status : "Reported"
    );

    if (!report) {
        return <h2>Report Not Found</h2>;
    }

    const handleUpdate = async () => {
        try {
            await updateReportStatusInDB(report.reportid, status);

            if (refreshReports) {
                await refreshReports();
            }

            alert("Status Updated Successfully!");

            navigate("/allreports");
        } catch (error) {
            alert(
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Status update failed"
            );
        }
    };

    return (
        <div>
            <h2>Update Report Status</h2>

            <p>Report ID: {report.reportid}</p>
            <p>Area: {report.area}</p>

            <label>Select Status:</label>

            <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
            >
                <option value="Reported">Reported</option>
                <option value="In progress">In Progress</option>
                <option value="Collected">Collected</option>
            </select>

            <button onClick={handleUpdate}>
                Save Status
            </button>
        </div>
    );
}

export default StatusUpdate;