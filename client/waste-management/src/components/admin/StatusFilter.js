import React from "react";

function StatusFilter({ status, setStatus }) {
    return (
        <div>
            <h3>Filter Reports</h3>

            <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
            >
                <option value="All">All Reports</option>
                <option value="Reported">Reported</option>
                <option value="In progress">In Progress</option>
                <option value="Collected">Collected</option>
            </select>
        </div>
    );
}

export default StatusFilter;