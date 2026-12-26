
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../services/apiService";

function Register() {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [userid, setUserid] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");

    const handleRegister = async (event) => {

        event.preventDefault();
        setError("");

        // Check password
        if (password !== confirmPassword) {
            setError("Password and Confirm Password do not match");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters");
            return;
        }

        // User details
        const newUser = {
             username: name,
             userid: Number(userid),
             email: email.trim(),
             password: password,
            role: "user"
        };

        try {

            // Send data to backend
            const response = await registerUser(newUser);

            alert(response.data.message);

            navigate("/login");

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Registration Failed. Please try again."
            );

        }

    };

    return (

        <div className="register-container">

            <div className="register-card">

                <h1>Waste Management</h1>

                <h2>User Registration</h2>

                <p>Create your account</p>

                {error && (
                    <p className="register-error">
                        {error}
                    </p>
                )}

                <form onSubmit={handleRegister}>

                    <label>Full Name</label>

                    <input
                        type="text"
                        placeholder="Enter your name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        required
                    />

                    <label>User ID</label>

                    <input
                        type="Number"
                        placeholder="Create User ID"
                        value={userid}
                        onChange={(event) => setUserid(event.target.value)}
                        required
                    />

                    <label>Email</label>

                    <input
                        type="email"
                        placeholder="Enter email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        placeholder="Create password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />

                    <label>Confirm Password</label>

                    <input
                        type="password"
                        placeholder="Confirm password"
                        value={confirmPassword}
                        onChange={(event) =>
                            setConfirmPassword(event.target.value)
                        }
                        required
                    />
                    <p>Accounts are registered as regular users.</p>

                    <button type="submit">
                        Register
                    </button>

                </form>

                <p className="login-link">
                    Already have an account?{" "}
                    <Link to="/login">Login</Link>
                </p>

            </div>

        </div>

    );

}

export default Register;
