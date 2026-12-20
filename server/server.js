const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(express.json());

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
}));

// MongoDB Connection
mongoose.connect("mongodb://localhost:27017/waste-management")
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.log("The connection error:", error);
    });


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


// HOME API

app.get("/", (req, res) => {
    res.send("Waste Management is running successfully");
});


// USER REGISTRATION

app.post("/register", async (req, res) => {

    try {

        const { userid, username, email, password, role } = req.body;

        // Check all fields
        if (!userid || !username || !email || !password || !role) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        // User ID must be a number
        if (Number.isNaN(Number(userid))) {
            return res.status(400).json({
                message: "User ID must be a number"
            });
        }

        // Check valid role
        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                message: "Invalid role selected"
            });
        }

        // Check existing User ID or Email
        const existingUser = await User.findOne({
            $or: [
                { userid: Number(userid) },
                { email: email }
            ]
        });

        if (existingUser) {
            return res.status(400).json({
                message: "User ID or Email already exists"
            });
        }

        // Create new user
        const user = await User.create({
            userid: Number(userid),
            username,
            email,
            password,
            role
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

        // Check password
        if (user.password !== password) {
            return res.status(401).json({
                message: "Invalid User ID or Password"
            });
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


// CREATE WASTE REPORT

app.post("/reports", async (req, res) => {

    try {

        const user = await User.findOne({
            userid: Number(req.body.userId)
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const report = await Wastereport.create({
            reportid: Number(req.body.reportid),
            area: req.body.area,
            landmark: req.body.landmark,
            description: req.body.description,
            wasteType: req.body.wasteType,
            reportedBy: user._id,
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


// VIEW MY REPORTS
// Example: http://localhost:5000/reports/my?userId=101

app.get("/reports/my", async (req, res) => {

    try {

        const user = await User.findOne({
            userid: Number(req.query.userId)
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const reports = await Wastereport.find({
            reportedBy: user._id
        }).populate("reportedBy", "userid username email");

        res.json(reports);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

});


// VIEW ALL REPORTS

app.get("/reports", async (req, res) => {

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


// VIEW ONE REPORT BY MONGODB _id

app.get("/reports/:id", async (req, res) => {

    try {

        const report = await Wastereport.findById(req.params.id)
            .populate("reportedBy", "userid username email");

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json(report);

    } catch (error) {

        res.status(400).json({
            error: error.message
        });

    }

});


// EDIT REPORT

app.put("/reports/:reportid", async (req, res) => {

    try {

        const user = await User.findOne({
            userid: Number(req.body.userId)
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const report = await Wastereport.findOne({
            reportid: Number(req.params.reportid)
        });

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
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
                reportedBy: user._id
            },
            {
                area: req.body.area,
                landmark: req.body.landmark,
                description: req.body.description,
                wasteType: req.body.wasteType
            },
            { new: true }
        );

        if (!updatedReport) {
            return res.status(403).json({
                message: "You cannot edit this report"
            });
        }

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


// UPDATE REPORT STATUS

app.patch("/reports/:reportid/status", async (req, res) => {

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


// DELETE REPORT

app.delete("/reports/:reportid", async (req, res) => {

    try {

        const report = await Wastereport.findOne({
            reportid: Number(req.params.reportid)
        });

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        // Admin can delete any report
        if (req.body.role === "admin") {

            await Wastereport.findOneAndDelete({
                reportid: Number(req.params.reportid)
            });

        } else {

            const user = await User.findOne({
                userid: Number(req.body.userId)
            });

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (report.status !== "Reported") {
                return res.status(400).json({
                    message: "Only Reported reports can be deleted"
                });
            }

            const deletedReport = await Wastereport.findOneAndDelete({
                reportid: Number(req.params.reportid),
                reportedBy: user._id
            });

            if (!deletedReport) {
                return res.status(403).json({
                    message: "You cannot delete this report"
                });
            }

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