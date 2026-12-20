import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Reportgarbage({ Addreport }) {

    const [reportid, setreportid] = useState("");
    const [area, setarea] = useState("");
    const [landmark, setlandmark] = useState("");
    const [description, setdescription] = useState("");
    const [wastetype, setwastetype] = useState("");
    const [date, setDate] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const handleSubmit = async (event) => {

        event.preventDefault();
        setError("");

        try {

            const loggedUser = JSON.parse(
                localStorage.getItem("user")
            );

            if (!loggedUser) {
                setError("Please login first");
                return;
            }

            const newreport = {
                reportid: Number(reportid),
                area: area,
                landmark: landmark,
                description: description,
                wasteType: wastetype,
                userId: loggedUser.userid,
                date: date
            };

            await Addreport(newreport);

            alert("Report submitted successfully!");

            navigate("/myreport");

        } catch (error) {

            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Report submission failed"
            );

        }
    };

    return (
        <div>
            <h1>Reporting Garbage</h1>
            <h2>Add Report</h2>

            {error && <p style={{ color: "red" }}>{error}</p>}

            <form onSubmit={handleSubmit}>

                <label>Report Id</label>
                <input
                    type="number"
                    value={reportid}
                    onChange={(event) => setreportid(event.target.value)}
                    placeholder="Enter"
                    required
                />
                <br />

                <label>Area</label>
                <input
                    type="text"
                    value={area}
                    onChange={(event) => setarea(event.target.value)}
                    placeholder="Enter"
                    required
                />
                <br />

                <label>Land Mark</label>
                <input
                    type="text"
                    value={landmark}
                    onChange={(event) => setlandmark(event.target.value)}
                    placeholder="Enter"
                    required
                />
                <br />

                <label>Description</label>
                <input
                    type="text"
                    value={description}
                    onChange={(event) => setdescription(event.target.value)}
                    placeholder="Enter"
                    required
                />
                <br />

                <label>Waste Type</label>
                <select
                    value={wastetype}
                    onChange={(event) => setwastetype(event.target.value)}
                    required
                >
                    <option value="">Select waste type</option>
                    <option value="Plastic">Plastic</option>
                    <option value="Organic">Organic</option>
                    <option value="General">General</option>
                </select>
                <br />

                <label>Date</label>
                <input
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    required
                />
                <br />

                <button type="submit">Report</button>

            </form>

            <button onClick={() => navigate("/myreport")}>
                View Report
            </button>
        </div>
    );
}

export default Reportgarbage;