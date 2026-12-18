const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the existing NEXUS frontend
app.use(express.static(path.join(__dirname, "..")));

// Backend status endpoint
app.get("/api/status", (req, res) => {
    res.status(200).json({
        success: true,
        application: "NEXUS Business Management System",
        message: "Backend is running successfully."
    });
});

// Start server
app.listen(PORT, () => {
    console.log("-----------------------------------");
    console.log("NEXUS BUSINESS MANAGEMENT SYSTEM");
    console.log(`Server: http://localhost:${PORT}`);
    console.log("-----------------------------------");
});
