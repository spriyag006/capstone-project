
import React from "react";
import { useNavigate } from "react-router-dom";

function AllReports({ reports }) {

    const navigate = useNavigate();

    return (
        <div>

            <h2>All Garbage Reports</h2>

            {reports.length === 0 ? (

                <p>No Reports Available</p>

            ) : (

                reports.map((report) => (

                    <div
                        key={report._id}
                        className="card"
                        onClick={() =>
                            navigate(`/reportdetails/${report._id}`)
                        }
                        style={{
                            border: "1px solid gray",
                            padding: "15px",
                            margin: "10px",
                            cursor: "pointer"
                        }}
                    >

                        <h3>Report ID: {report.reportid}</h3>

                        <p>Area: {report.area}</p>

                        <p>Waste Type: {report.wasteType}</p>

                        <p>Status: {report.status}</p>

                        <p>Click to view details</p>

                    </div>

                ))

            )}
            <button onClick={() => navigate("/admindashboard")}>Back</button>

        </div>
    );
}

export default AllReports;
