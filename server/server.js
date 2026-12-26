require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const {
    hashPassword,
    isHashedPassword,
    verifyPassword,
    signToken,
    verifyToken
} = require("./security");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

// Basic response hardening headers
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
});

app.use(cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
}));

// MongoDB Connection
if (require.main === module) {
    if (!process.env.MONGO_URI) {
        console.error("MONGO_URI is missing");
        process.exit(1);
    }

    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("MongoDB Atlas connected successfully");

            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch(error => {
            console.log("MongoDB connection error:", error);
            process.exit(1);
        });
}


// USER SCHEMA

const userschema = new mongoose.Schema({

    userid: {
        type: Number,
        required: true,
        unique: true
    },

    username: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        required: true,
        enum: ["user", "admin"]
    }

}, { timestamps: true });


// WASTE REPORT SCHEMA

const wastereportschema = new mongoose.Schema({

    reportid: {
        type: Number,
        required: true,
        unique: true
    },

    area: String,
    landmark: String,
    description: String,
    wasteType: String,

    status: {
        type: String,
        enum: ["Reported", "In progress", "Collected"],
        default: "Reported"
    },

    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    date: Date

}, { timestamps: true });


const User = mongoose.model("User", userschema);
const Wastereport = mongoose.model("Wastereport", wastereportschema);


// AUTHENTICATION & AUTHORIZATION MIDDLEWARE

async function authenticate(req, res, next) {

    try {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : null;
        const payload = verifyToken(token);

        if (!payload) {
            return res.status(401).json({
                message: "Authentication required or session expired"
            });
        }

        // Always resolve the current user from the database so the role cannot
        // be forged or stale.
        const user = await User.findOne({ userid: Number(payload.userid) });

        if (!user || user.role !== payload.role) {
            return res.status(401).json({
                message: "Invalid or expired session"
            });
        }

        req.authUser = user;
        next();

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }

}

function requireAdmin(req, res, next) {
    if (req.authUser.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required"
        });
    }
    next();
}

function isOwner(report, user) {
    return Boolean(report.reportedBy) &&
        String(report.reportedBy) === String(user._id);
}


// HOME API

app.get("/", (req, res) => {
    res.send("Waste Management is running successfully");
});


// USER REGISTRATION

app.post("/register", async (req, res) => {

    try {

        const { userid, username, email, password, role } = req.body;

        // Check all fields
        if (!userid || !username || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        // User ID must be a positive integer
        const numericId = Number(userid);
        if (!Number.isInteger(numericId) || numericId <= 0) {
            return res.status(400).json({
                message: "User ID must be a positive number"
            });
        }

        // Basic email validation
        if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        // Password strength check
        if (typeof password !== "string" || password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        // Admin accounts cannot be created through public registration
        if (String(role || "user").toLowerCase() === "admin") {
            return res.status(403).json({
                message: "Admin self-registration is not allowed"
            });
        }

        if (role && String(role).toLowerCase() !== "user") {
            return res.status(400).json({
                message: "Invalid role selected"
            });
        }

        // Check existing User ID or Email
        const existingUser = await User.findOne({
            $or: [
                { userid: numericId },
                { email: email.trim() }
            ]
        });

        if (existingUser) {
            return res.status(400).json({
                message: "User ID or Email already exists"
            });
        }

        // Store a salted hash instead of the plaintext password
        const passwordHash = await hashPassword(password);

        // Create new user
        const user = await User.create({
            userid: numericId,
            username: String(username).trim(),
            email: email.trim(),
            password: passwordHash,
            role: "user"
        });

        res.status(201).json({
            message: "Registration Successful!",
            user: {
                userid: user.userid,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


// USER LOGIN

app.post("/login", async (req, res) => {

    try {

        const { userid, password, role } = req.body;

        const numericId = Number(userid);

        if (Number.isNaN(numericId)) {
            return res.status(400).json({
                message: "User ID must be a number"
            });
        }

        // Find user using User ID
        const user = await User.findOne({
            userid: numericId
        });

        // Check user exists
        if (!user) {
            return res.status(401).json({
                message: "Invalid User ID or Password"
            });
        }

        // Check hashed password
        const validPassword = await verifyPassword(password, user.password);
        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid User ID or Password"
            });
        }

        // Upgrade legacy plaintext passwords to a salted hash on successful login
        if (!isHashedPassword(user.password)) {
            user.password = await hashPassword(password);
            await user.save();
        }

        // Check selected role
        if (user.role !== String(role).toLowerCase()) {
            return res.status(403).json({
                message: "You are not authorized to login as " + role
            });
        }

        // Successful Login
        res.json({
            message: "Login successful",
            token: signToken(user),
            user: {
                userid: user.userid,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


// CREATE WASTE REPORT (any authenticated user)

app.post("/reports", authenticate, async (req, res) => {  // authenticate-user login panirukararu nu  chck panum 


    try {

        const report = await Wastereport.create({
            reportid: Number(req.body.reportid),
            area: req.body.area,
            landmark: req.body.landmark,
            description: req.body.description,
            wasteType: req.body.wasteType,
            reportedBy: req.authUser._id,
            status: "Reported",
            date: req.body.date ? new Date(req.body.date) : new Date()
        });

        res.status(201).json({
            message: "Waste report created successfully",
            report
        });

    } catch (error) {

        res.status(400).json({
            error: error.message
        });

    }

});


// VIEW MY REPORTS (based on the authenticated user, not query parameters)

app.get("/reports/my", authenticate, async (req, res) => {

    try {

        const reports = await Wastereport.find({
            reportedBy: req.authUser._id  //after the token verification it keeps the detail in authUser
        }).populate("reportedBy", "userid username email");

        res.json(reports);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});


// VIEW ALL REPORTS (admin only)

app.get("/reports", authenticate, requireAdmin, async (req, res) => {

    try {

        const reports = await Wastereport.find()
            .populate("reportedBy", "userid username email");

        res.json(reports);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});


// VIEW ONE REPORT BY MONGODB _id (owner or admin)

app.get("/reports/:id", authenticate, async (req, res) => {

    try {

        const report = await Wastereport.findById(req.params.id)
            .populate("reportedBy", "userid username email");

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (req.authUser.role !== "admin" && !isOwner(report, req.authUser)) {
            return res.status(403).json({
                message: "You cannot view this report"
            });
        }

        res.json(report);

    } catch (error) {

        res.status(400).json({
            error: error.message
        });

    }

});


// EDIT REPORT (owner only, while status is Reported)

app.put("/reports/:reportid", authenticate, async (req, res) => {

    try {

        const report = await Wastereport.findOne({
            reportid: Number(req.params.reportid)
        });

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (!isOwner(report, req.authUser)) {
            return res.status(403).json({
                message: "You cannot edit this report"
            });
        }

        if (report.status !== "Reported") {
            return res.status(400).json({
                message: "Only Reported reports can be edited"
            });
        }

        const updatedReport = await Wastereport.findOneAndUpdate(
            {
                reportid: Number(req.params.reportid),
                reportedBy: req.authUser._id
            },
            {
                area: req.body.area,
                landmark: req.body.landmark,
                description: req.body.description,
                wasteType: req.body.wasteType
            },
            { new: true } //return the updated document
        );

        res.json({
            message: "Report updated successfully",
            updatedReport
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});


// UPDATE REPORT STATUS (admin only)

app.patch("/reports/:reportid/status", authenticate, requireAdmin, async (req, res) => {

    try {

        const updatedReport = await Wastereport.findOneAndUpdate(
            {
                reportid: Number(req.params.reportid)
            },
            {
                status: req.body.status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedReport) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Report status updated successfully",
            updatedReport
        });

    } catch (error) {

        res.status(400).json({
            error: error.message
        });

    }

});


// DELETE REPORT (admin can delete any, user can delete own Reported reports)

app.delete("/reports/:reportid", authenticate, async (req, res) => {

    try {

        const report = await Wastereport.findOne({
            reportid: Number(req.params.reportid)
        });

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (req.authUser.role === "admin") {

            await Wastereport.findOneAndDelete({
                reportid: Number(req.params.reportid)
            });

        } else {

            if (!isOwner(report, req.authUser)) {
                return res.status(403).json({
                    message: "You cannot delete this report"
                });
            }

            if (report.status !== "Reported") {
                return res.status(400).json({
                    message: "Only Reported reports can be deleted"
                });
            }

            await Wastereport.findOneAndDelete({
                reportid: Number(req.params.reportid),
                reportedBy: req.authUser._id
            });

        }

        res.json({
            message: "Report deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});


module.exports = app;
