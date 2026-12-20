
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function LoginHome() {

    const navigate = useNavigate();

    const [role, setRole] = useState("");
    const [userid, setUserid] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // Login Function
    const handleLogin = async (event) => {

        event.preventDefault();
        setError("");

        if (!userid.trim() || !password.trim()) {
            setError("Please enter User ID and Password");
            return;
        }

        try {

            // Send User ID, Password and Role
            const response = await axios.post(
                "http://localhost:5000/login",
                {
                    userid: Number(userid),
                    password: password,
                    role: role.toLowerCase()
                }
            );

            const user = response.data.user;
            localStorage.setItem("user", JSON.stringify(user));
            // Admin Login
            if (user.role === "admin") {

                alert("Admin Login Successful!");

                navigate("/admindashboard");

            }

            // User Login
            else if (user.role === "user") {

                alert("User Login Successful!");

                navigate("/userdashboard");

            }

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Invalid User ID or Password"
            );

        }

    };

    // Close Login Popup
    const closePopup = () => {

        setRole("");
        setUserid("");
        setPassword("");
        setError("");

    };

    return (

        <div className="home-container">

            {!role ? (

                <>

                    <h1>Waste Management Application</h1>

                    <p className="subtitle">
                        Select Your Login Type
                    </p>

                    <div className="role-container">

                        {/* Admin Card */}

                        <div
                            className="role-card admin-card"
                            onClick={() => setRole("Admin")}
                        >
                            <h2>Admin</h2>
                            <p>Admin Login</p>
                        </div>

                        {/* User Card */}

                        <div
                            className="role-card user-card"
                            onClick={() => setRole("User")}
                        >
                            <h2>User</h2>
                            <p>User Login</p>
                        </div>

                    </div>

                    <p>
                        New User?
                        <Link to="/register"> Register Here</Link>
                    </p>

                </>

            ) : (

                <div className="login-popup">

                    <button
                        type="button"
                        className="close-btn"
                        onClick={closePopup}
                    >
                        X
                    </button>

                    <h2>{role} Login</h2>

                    {error && (
                        <p style={{ color: "red" }}>
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleLogin}>

                        <label>User ID</label>

                        <input
                            type="number"
                            placeholder="Enter User ID"
                            value={userid}
                            onChange={(event) =>
                                setUserid(event.target.value)
                            }
                            required
                        />

                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter Password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            required
                        />

                        <button type="submit">
                            Login
                        </button>

                    </form>

                </div>

            )}

        </div>

    );

}

export default LoginHome;
